using System.Net;
using System.Text.Json;
using HarmonyProject.API.Helpers.Exceptions;

namespace HarmonyProject.API.Middleware;

public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception ex)
    {
        context.Response.ContentType = "application/json";

        var (statusCode, message) = ex switch
        {
            NotFoundException       => (HttpStatusCode.NotFound,           ex.Message),
            UnauthorizedException   => (HttpStatusCode.Unauthorized,       ex.Message),
            ValidationException     => (HttpStatusCode.BadRequest,         ex.Message),
            _                       => (HttpStatusCode.InternalServerError,"An unexpected error occurred.")
        };

        context.Response.StatusCode = (int)statusCode;

        var response = new { error = message };
        await context.Response.WriteAsync(JsonSerializer.Serialize(response));
    }
}
