using HarmonyProject.API.DTOs.Auth;
using HarmonyProject.API.Enums;
using HarmonyProject.API.Helpers;
using HarmonyProject.API.Helpers.Exceptions;
using HarmonyProject.API.Models;
using HarmonyProject.API.Repositories.Interfaces;
using HarmonyProject.API.Services.Interfaces;

namespace HarmonyProject.API.Services;

public class AuthService : IAuthService
{
    private readonly IEmployeeRepository _empRepo;
    private readonly JwtHelper _jwt;

    public AuthService(IEmployeeRepository empRepo, JwtHelper jwt)
    {
        _empRepo = empRepo;
        _jwt = jwt;
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var employee = await _empRepo.GetByEmailAsync(dto.Email)
            ?? throw new UnauthorizedException("Invalid email or password.");

        if (!PasswordHasher.Verify(dto.Password, employee.PasswordHash))
            throw new UnauthorizedException("Invalid email or password.");

        return BuildResponse(employee);
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        var existing = await _empRepo.GetByEmailAsync(dto.Email);
        if (existing != null)
            throw new ValidationException("Email already in use.");

        var employee = new Employee
        {
            Name = dto.Name,
            Email = dto.Email,
            PasswordHash = PasswordHasher.Hash(dto.Password),
            Role = UserRole.USER,
            DeptId = dto.DeptId
        };

        var created = await _empRepo.CreateAsync(employee);
        // Reload with department
        var full = await _empRepo.GetByIdAsync(created.EmplId) ?? created;
        return BuildResponse(full);
    }

    private AuthResponseDto BuildResponse(Employee e) => new()
    {
        Token = _jwt.GenerateToken(e),
        EmplId = e.EmplId,
        Name = e.Name,
        Email = e.Email,
        Role = e.Role.ToString(),
        DeptId = e.DeptId,
        DepartmentName = e.Department?.Name ?? string.Empty
    };
}
