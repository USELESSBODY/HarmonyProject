using System.Security.Claims;
using HarmonyProject.API.Data;
using HarmonyProject.API.DTOs.Employee;
using HarmonyProject.API.Enums;
using HarmonyProject.API.Helpers;
using HarmonyProject.API.Helpers.Exceptions;
using HarmonyProject.API.Models;
using HarmonyProject.API.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HarmonyProject.API.Controllers;

[ApiController]
[Route("api/employees")]
[Authorize]
public class EmployeesController : ControllerBase
{
    private readonly IEmployeeRepository _repo;
    private readonly AppDbContext _ctx;

    public EmployeesController(IEmployeeRepository repo, AppDbContext ctx)
    {
        _repo = repo;
        _ctx = ctx;
    }

    [HttpGet]
    [Authorize(Roles = "ADMIN,DEPT_RESPONSIBLE")]
    public async Task<IActionResult> GetAll()
    {
        var employees = await _repo.GetAllAsync();
        return Ok(employees.Select(MapEmployee));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var emp = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Employee {id} not found.");
        return Ok(MapEmployee(emp));
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Create([FromBody] CreateEmployeeDto dto)
    {
        if (!Enum.TryParse<UserRole>(dto.Role, true, out var role))
            throw new ValidationException($"Invalid role: {dto.Role}");

        var emp = new Employee
        {
            Name = dto.Name,
            Email = dto.Email,
            PasswordHash = PasswordHasher.Hash(dto.Password),
            Role = role,
            DeptId = dto.DeptId
        };
        var created = await _repo.CreateAsync(emp);
        return CreatedAtAction(nameof(GetById), new { id = created.EmplId }, MapEmployee(created));
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeDto dto)
    {
        var emp = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Employee {id} not found.");
        if (dto.Name != null) emp.Name = dto.Name;
        if (dto.Email != null) emp.Email = dto.Email;
        if (dto.DeptId.HasValue) emp.DeptId = dto.DeptId.Value;
        if (dto.Role != null && Enum.TryParse<UserRole>(dto.Role, true, out var r)) emp.Role = r;
        var updated = await _repo.UpdateAsync(emp);
        return Ok(MapEmployee(updated));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Delete(int id)
    {
        await _repo.DeleteAsync(id);
        return NoContent();
    }

    private static EmployeeResponseDto MapEmployee(Employee e) => new()
    {
        EmplId = e.EmplId,
        Name = e.Name,
        Email = e.Email,
        Role = e.Role.ToString(),
        DeptId = e.DeptId,
        DepartmentName = e.Department?.Name ?? string.Empty
    };
}

[ApiController]
[Route("api/departments")]
public class DepartmentsController : ControllerBase
{
    private readonly AppDbContext _ctx;
    public DepartmentsController(AppDbContext ctx) => _ctx = ctx;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var depts = await _ctx.Departments
            .Include(d => d.Responsible)
            .ToListAsync();
        return Ok(depts.Select(d => new DepartmentDto
        {
            DeptId = d.DeptId,
            Name = d.Name,
            ResponsibleEmplId = d.ResponsibleEmplId,
            ResponsibleName = d.Responsible?.Name
        }));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var d = await _ctx.Departments.Include(x => x.Responsible).FirstOrDefaultAsync(x => x.DeptId == id)
            ?? throw new NotFoundException($"Department {id} not found.");
        return Ok(new DepartmentDto
        {
            DeptId = d.DeptId, Name = d.Name,
            ResponsibleEmplId = d.ResponsibleEmplId,
            ResponsibleName = d.Responsible?.Name
        });
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Create([FromBody] CreateDepartmentDto dto)
    {
        var dept = new Department { Name = dto.Name, ResponsibleEmplId = dto.ResponsibleEmplId };
        _ctx.Departments.Add(dept);
        await _ctx.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = dept.DeptId }, dept);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateDepartmentDto dto)
    {
        var dept = await _ctx.Departments.FindAsync(id) ?? throw new NotFoundException($"Department {id} not found.");
        dept.Name = dto.Name;
        dept.ResponsibleEmplId = dto.ResponsibleEmplId;
        await _ctx.SaveChangesAsync();
        return Ok(dept);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Delete(int id)
    {
        var dept = await _ctx.Departments.FindAsync(id) ?? throw new NotFoundException($"Department {id} not found.");
        _ctx.Departments.Remove(dept);
        await _ctx.SaveChangesAsync();
        return NoContent();
    }
}