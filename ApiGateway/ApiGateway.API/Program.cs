using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Serilog;
using System.Text;
using Yarp.ReverseProxy.Configuration;
using ApiGateway.API.Middleware;
using ApiGateway.API.Extensions;

var builder = WebApplication.CreateBuilder(args);

// Configure Serilog
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .CreateLogger();

builder.Host.UseSerilog();

try
{
    Log.Information("Starting API Gateway...");

    // Add services to the container
    builder.Services.AddControllers();
    builder.Services.AddEndpointsApiExplorer();
    
    // Configure Swagger - simplified configuration
    builder.Services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new()
        {
            Title = "API Gateway",
            Version = "v1",
            Description = "API Gateway for UserMgmt and CourseMgmt microservices"
        });
    });

    // Configure CORS
    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowAll", policy =>
        {
            policy.AllowAnyOrigin()
                  .AllowAnyMethod()
                  .AllowAnyHeader();
        });
    });

    // Configure JWT Authentication
    var jwtSecretKey = builder.Configuration["Jwt:SecretKey"] 
        ?? throw new InvalidOperationException("JWT SecretKey is not configured");
    var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "UserMgmt";
    var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "ApiGateway";

    builder.Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecretKey)),
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateLifetime = builder.Configuration.GetValue<bool>("Jwt:ValidateLifetime", true),
            ClockSkew = TimeSpan.FromSeconds(builder.Configuration.GetValue<int>("Jwt:ClockSkew", 0))
        };
    });

    builder.Services.AddAuthorization();

    // Configure Rate Limiting (built-in .NET 8)
    if (builder.Configuration.GetValue<bool>("RateLimiting:EnableRateLimiting", true))
    {
        builder.Services.AddRateLimiter(options =>
        {
            options.GlobalLimiter = System.Threading.RateLimiting.PartitionedRateLimiter.Create<HttpContext, string>(context =>
                System.Threading.RateLimiting.RateLimitPartition.GetFixedWindowLimiter(
                    partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                    factory: partition => new System.Threading.RateLimiting.FixedWindowRateLimiterOptions
                    {
                        AutoReplenishment = true,
                        PermitLimit = builder.Configuration.GetValue<int>("RateLimiting:PermitLimit", 100),
                        Window = TimeSpan.Parse(builder.Configuration["RateLimiting:Window"] ?? "00:01:00"),
                        QueueLimit = builder.Configuration.GetValue<int>("RateLimiting:QueueLimit", 0)
                    }));
        });
    }

    // Configure Health Checks
    var userMgmtUrl = builder.Configuration["Microservices:UserMgmt:HealthCheckUrl"] ?? "http://localhost:5132/health";
    var courseMgmtUrl = builder.Configuration["Microservices:CourseMgmt:HealthCheckUrl"] ?? "http://localhost:5054/health";

    builder.Services.AddHealthChecks()
        .AddUrlGroup(new Uri(userMgmtUrl), "usermgmt", tags: new[] { "usermgmt", "ready" })
        .AddUrlGroup(new Uri(courseMgmtUrl), "coursemgmt", tags: new[] { "coursemgmt", "ready" });

    // Configure YARP Reverse Proxy
    builder.Services.AddReverseProxy()
        .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"))
        .AddTransforms<RequestTransform>();

    var app = builder.Build();

    // Configure the HTTP request pipeline
    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI(c =>
        {
            c.SwaggerEndpoint("/swagger/v1/swagger.json", "API Gateway v1");
            c.RoutePrefix = string.Empty; // Set Swagger UI at root
        });
    }

    // Add custom middleware
    app.UseMiddleware<ExceptionHandlingMiddleware>();
    app.UseMiddleware<RequestLoggingMiddleware>();

    app.UseHttpsRedirection();
    app.UseCors("AllowAll");

    // Authentication & Authorization
    app.UseAuthentication();
    app.UseAuthorization();

    // Rate Limiting
    if (builder.Configuration.GetValue<bool>("RateLimiting:EnableRateLimiting", true))
    {
        app.UseRateLimiter();
    }

    // Health Checks
    app.MapHealthChecks("/health", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
    {
        ResponseWriter = async (context, report) =>
        {
            context.Response.ContentType = "application/json";
            var result = System.Text.Json.JsonSerializer.Serialize(new
            {
                status = report.Status.ToString(),
                checks = report.Entries.Select(e => new
                {
                    name = e.Key,
                    status = e.Value.Status.ToString(),
                    exception = e.Value.Exception?.Message,
                    duration = e.Value.Duration.ToString()
                })
            });
            await context.Response.WriteAsync(result);
        }
    });

    app.MapHealthChecks("/health/ready", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
    {
        Predicate = check => check.Tags.Contains("ready")
    });

    app.MapHealthChecks("/health/live", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
    {
        Predicate = _ => false
    });

    // Map controllers
    app.MapControllers();

    // Map YARP reverse proxy
    app.MapReverseProxy();

    Log.Information("API Gateway started successfully");

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "API Gateway failed to start");
    throw;
}
finally
{
    Log.CloseAndFlush();
}
