# API Gateway

A production-ready API Gateway built with .NET 8 and YARP (Yet Another Reverse Proxy) for routing requests to UserMgmt and CourseMgmt microservices.

## 🏗 Architecture

This API Gateway follows industry best practices and implements:

- **YARP Reverse Proxy** - Microsoft's high-performance reverse proxy
- **JWT Authentication** - Token validation and forwarding
- **Rate Limiting** - Built-in .NET 8 rate limiting
- **Health Checks** - Gateway and downstream service health monitoring
- **Structured Logging** - Serilog with file and console sinks
- **Request/Response Logging** - Comprehensive request tracking
- **Error Handling** - Global exception handling middleware
- **CORS Support** - Cross-origin resource sharing
- **Swagger/OpenAPI** - API documentation

## 📋 Features

### Core Features

- ✅ **Request Routing** - Routes requests to appropriate microservices
- ✅ **Authentication Forwarding** - JWT token validation and forwarding
- ✅ **Rate Limiting** - IP-based rate limiting (configurable)
- ✅ **Health Checks** - Gateway and microservice health monitoring
- ✅ **Request Logging** - Comprehensive request/response logging
- ✅ **Error Handling** - Global exception handling
- ✅ **Correlation Tracking** - Request correlation IDs
- ✅ **Load Balancing** - Ready for multiple service instances

### Security Features

- ✅ JWT token validation
- ✅ Authentication header forwarding
- ✅ Rate limiting per IP
- ✅ CORS configuration
- ✅ Request validation

## 🚀 Getting Started

### Prerequisites

- .NET 8 SDK
- UserMgmt microservice running on `http://localhost:5132`
- CourseMgmt microservice running on `http://localhost:5054`

### Configuration

Update `appsettings.json` with your microservice URLs:

```json
{
  "Microservices": {
    "UserMgmt": {
      "BaseUrl": "http://localhost:5132",
      "HealthCheckUrl": "http://localhost:5132/health"
    },
    "CourseMgmt": {
      "BaseUrl": "http://localhost:5054",
      "HealthCheckUrl": "http://localhost:5054/health"
    }
  },
  "Jwt": {
    "SecretKey": "YourSuperSecretKeyThatShouldBeAtLeast32CharactersLong!",
    "Issuer": "UserMgmt",
    "Audience": "ApiGateway"
  }
}
```

### Running the Gateway

```bash
cd ApiGateway.API
dotnet run
```

The gateway will start on:
- **HTTP**: `http://localhost:5000`
- **HTTPS**: `https://localhost:5001`
- **Swagger**: `http://localhost:5000/swagger`

## 🔌 API Routes

### Authentication Routes (No Auth Required)

All authentication routes are proxied to UserMgmt service:

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh-token` - Refresh access token

### User Management Routes (Auth Required)

- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/{id}` - Get user by ID
- `POST /api/v1/users` - Create user (Admin only)
- `PUT /api/v1/users/{id}` - Update user (Admin only)
- `DELETE /api/v1/users/{id}` - Delete user (Admin only)

### Course Management Routes (Auth Required)

- `GET /api/v1/courses` - Get all courses
- `GET /api/v1/courses/{id}` - Get course by ID
- `POST /api/v1/courses` - Create course (Educator/Admin)
- `PUT /api/v1/courses/{id}` - Update course (Educator/Admin)
- `DELETE /api/v1/courses/{id}` - Delete course (Educator/Admin)

### Health Check Routes

- `GET /health` - Overall health check
- `GET /health/ready` - Readiness check (includes downstream services)
- `GET /health/live` - Liveness check

## 🔐 Authentication

### Getting a Token

1. **Register or Login**:
   ```bash
   POST /api/v1/auth/login
   {
     "email": "user@example.com",
     "password": "password123"
   }
   ```

2. **Use the Token**:
   ```bash
   Authorization: Bearer <access-token>
   ```

### Token Validation

The gateway validates JWT tokens using:
- Secret key from configuration
- Issuer validation
- Audience validation
- Lifetime validation

Valid tokens are forwarded to downstream microservices.

## 📊 Rate Limiting

Rate limiting is configured per IP address:

- **Default**: 100 requests per minute
- **Window**: 1 minute
- **Queue Limit**: 0 (no queuing)

Configure in `appsettings.json`:
```json
{
  "RateLimiting": {
    "EnableRateLimiting": true,
    "PermitLimit": 100,
    "Window": "00:01:00",
    "QueueLimit": 0
  }
}
```

## 📝 Logging

### Log Locations

- **Console**: Structured JSON logs
- **File**: `logs/apigateway-{date}.log`
- **Retention**: 7 days

### Log Levels

- **Information**: Request/response logging
- **Warning**: Non-critical issues
- **Error**: Exceptions and errors
- **Debug**: Detailed debugging (Development only)

### Log Format

```
[2024-01-01 10:00:00.000 +00:00 INF] Incoming Request: GET /api/v1/courses | RequestId: 0HN123... | IP: 127.0.0.1
```

## 🏥 Health Checks

### Health Check Endpoints

1. **Overall Health** (`/health`)
   - Returns status of gateway and all downstream services

2. **Readiness** (`/health/ready`)
   - Checks if gateway and downstream services are ready
   - Used by orchestrators (Kubernetes, Docker Swarm)

3. **Liveness** (`/health/live`)
   - Checks if gateway is alive
   - Used for container health checks

### Health Check Response

```json
{
  "status": "Healthy",
  "checks": [
    {
      "name": "usermgmt",
      "status": "Healthy",
      "duration": "00:00:00.1234567"
    },
    {
      "name": "coursemgmt",
      "status": "Healthy",
      "duration": "00:00:00.0987654"
    }
  ]
}
```

## 🐳 Docker

### Build Docker Image

```bash
docker build -t api-gateway:latest -f ApiGateway.API/Dockerfile .
```

### Run Docker Container

```bash
docker run -d \
  --name api-gateway \
  -p 5000:80 \
  -e ASPNETCORE_ENVIRONMENT=Development \
  -e Microservices__UserMgmt__BaseUrl=http://host.docker.internal:5132 \
  -e Microservices__CourseMgmt__BaseUrl=http://host.docker.internal:5054 \
  api-gateway:latest
```

### Docker Compose

See root `docker-compose.yml` for complete setup with all services.

## 🔧 Configuration

### Environment Variables

Override configuration using environment variables:

```bash
# Microservice URLs
Microservices__UserMgmt__BaseUrl=http://usermgmt:5132
Microservices__CourseMgmt__BaseUrl=http://coursemgmt:5054

# JWT Configuration
Jwt__SecretKey=your-secret-key
Jwt__Issuer=UserMgmt
Jwt__Audience=ApiGateway

# Rate Limiting
RateLimiting__PermitLimit=200
RateLimiting__Window=00:01:00
```

## 📈 Monitoring

### Request Tracking

Every request includes:
- **Correlation ID**: Unique request identifier
- **X-Correlation-Id**: Forwarded to downstream services
- **X-Forwarded-For**: Client IP address
- **X-Real-IP**: Original client IP

### Metrics

- Request count
- Response times
- Error rates
- Health check status

## 🛠 Development

### Project Structure

```
ApiGateway.API/
├── Middleware/
│   ├── ExceptionHandlingMiddleware.cs
│   └── RequestLoggingMiddleware.cs
├── Extensions/
│   └── RequestTransform.cs
├── Program.cs
├── appsettings.json
└── Dockerfile
```

### Adding New Routes

Update `appsettings.json` under `ReverseProxy.Routes`:

```json
{
  "ReverseProxy": {
    "Routes": {
      "new-service-route": {
        "ClusterId": "new-service-cluster",
        "Match": {
          "Path": "/api/v1/new-service/{**catch-all}"
        },
        "AuthorizationPolicy": "RequireAuthenticated"
      }
    },
    "Clusters": {
      "new-service-cluster": {
        "Destinations": {
          "destination1": {
            "Address": "http://localhost:6000/"
          }
        }
      }
    }
  }
}
```

## 🔒 Security Best Practices

1. **Use HTTPS in Production**
2. **Store JWT Secret in Secure Configuration** (Azure Key Vault, AWS Secrets Manager)
3. **Enable Rate Limiting** to prevent abuse
4. **Monitor Health Checks** for service availability
5. **Review Logs Regularly** for security incidents
6. **Keep Dependencies Updated**

## 📚 Additional Resources

- [YARP Documentation](https://microsoft.github.io/reverse-proxy/)
- [.NET 8 Rate Limiting](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit)
- [Serilog Documentation](https://serilog.net/)

## 🤝 Contributing

1. Follow .NET coding standards
2. Add unit tests for new features
3. Update documentation
4. Follow semantic versioning

---

**Built with**: .NET 8, YARP 2.2.0, Serilog  
**License**: ISC

