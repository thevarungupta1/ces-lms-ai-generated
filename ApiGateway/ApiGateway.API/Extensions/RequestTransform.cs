using Yarp.ReverseProxy.Transforms;
using Yarp.ReverseProxy.Transforms.Builder;

namespace ApiGateway.API.Extensions;

/// <summary>
/// Custom request transform to forward authentication headers and add correlation tracking
/// </summary>
public class RequestTransform : ITransformProvider
{
    public void ValidateRoute(TransformRouteValidationContext context)
    {
        // No validation needed
    }

    public void ValidateCluster(TransformClusterValidationContext context)
    {
        // No validation needed
    }

    public void Apply(TransformBuilderContext context)
    {
        // Forward Authorization header and add correlation ID
        context.AddRequestTransform(transformContext =>
        {
            // Forward Authorization header if present (YARP forwards it by default, but we ensure it)
            var authHeader = transformContext.HttpContext.Request.Headers["Authorization"].ToString();
            if (!string.IsNullOrEmpty(authHeader) && !transformContext.ProxyRequest.Headers.Contains("Authorization"))
            {
                transformContext.ProxyRequest.Headers.Add("Authorization", authHeader);
            }

            // Add correlation ID for request tracking
            var correlationId = transformContext.HttpContext.TraceIdentifier;
            if (!transformContext.ProxyRequest.Headers.Contains("X-Correlation-Id"))
            {
                transformContext.ProxyRequest.Headers.Add("X-Correlation-Id", correlationId);
            }
            
            // Add forwarded IP
            var remoteIp = transformContext.HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            if (!transformContext.ProxyRequest.Headers.Contains("X-Forwarded-For"))
            {
                transformContext.ProxyRequest.Headers.Add("X-Forwarded-For", remoteIp);
            }
            if (!transformContext.ProxyRequest.Headers.Contains("X-Real-IP"))
            {
                transformContext.ProxyRequest.Headers.Add("X-Real-IP", remoteIp);
            }

            return default;
        });
    }
}

