using HarmonyProject.API.Data;
using HarmonyProject.API.Helpers.Exceptions;
using HarmonyProject.API.Models;
using HarmonyProject.API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HarmonyProject.API.Repositories;

public class EmployeeRepository : IEmployeeRepository
{
    private readonly AppDbContext _ctx;
    public EmployeeRepository(AppDbContext ctx) => _ctx = ctx;

    public async Task<Employee?> GetByIdAsync(int id) =>
        await _ctx.Employees.Include(e => e.Department).FirstOrDefaultAsync(e => e.EmplId == id);

    public async Task<Employee?> GetByEmailAsync(string email) =>
        await _ctx.Employees.Include(e => e.Department).FirstOrDefaultAsync(e => e.Email == email);

    public async Task<IEnumerable<Employee>> GetAllAsync() =>
        await _ctx.Employees.Include(e => e.Department).ToListAsync();

    public async Task<IEnumerable<Employee>> GetByDepartmentAsync(int deptId) =>
        await _ctx.Employees.Include(e => e.Department).Where(e => e.DeptId == deptId).ToListAsync();

    public async Task<Employee> CreateAsync(Employee employee)
    {
        _ctx.Employees.Add(employee);
        await _ctx.SaveChangesAsync();
        return employee;
    }

    public async Task<Employee> UpdateAsync(Employee employee)
    {
        _ctx.Employees.Update(employee);
        await _ctx.SaveChangesAsync();
        return employee;
    }

    public async Task DeleteAsync(int id)
    {
        var emp = await GetByIdAsync(id) ?? throw new NotFoundException($"Employee {id} not found");
        _ctx.Employees.Remove(emp);
        await _ctx.SaveChangesAsync();
    }
}
