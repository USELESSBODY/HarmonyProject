using HarmonyProject.API.Data;
using HarmonyProject.API.Helpers.Exceptions;
using HarmonyProject.API.Models;
using HarmonyProject.API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HarmonyProject.API.Repositories;

public class ComplaintRepository : IComplaintRepository
{
    private readonly AppDbContext _ctx;
    public ComplaintRepository(AppDbContext ctx) => _ctx = ctx;

    private IQueryable<Complaint> BaseQuery() =>
        _ctx.Complaints
            .Include(c => c.Asset)
            .Include(c => c.Employee).ThenInclude(e => e!.Department)
            .Include(c => c.Comments).ThenInclude(cm => cm.Employee)
            .Include(c => c.Workflows).ThenInclude(w => w.Employee);

    public async Task<Complaint?> GetByIdAsync(int id) =>
        await BaseQuery().FirstOrDefaultAsync(c => c.ComplaintId == id);

    public async Task<IEnumerable<Complaint>> GetAllAsync() =>
        await BaseQuery().OrderByDescending(c => c.CreatedAt).ToListAsync();

    public async Task<IEnumerable<Complaint>> GetByEmployeeAsync(int emplId) =>
        await BaseQuery().Where(c => c.EmplId == emplId).OrderByDescending(c => c.CreatedAt).ToListAsync();

    public async Task<IEnumerable<Complaint>> GetByDepartmentAsync(int deptId) =>
        await BaseQuery().Where(c => c.Employee!.DeptId == deptId).OrderByDescending(c => c.CreatedAt).ToListAsync();

    public async Task<Complaint> CreateAsync(Complaint complaint)
    {
        _ctx.Complaints.Add(complaint);
        await _ctx.SaveChangesAsync();
        return (await GetByIdAsync(complaint.ComplaintId))!;
    }

    public async Task<Complaint> UpdateAsync(Complaint complaint)
    {
        _ctx.Complaints.Update(complaint);
        await _ctx.SaveChangesAsync();
        return (await GetByIdAsync(complaint.ComplaintId))!;
    }

    public async Task DeleteAsync(int id)
    {
        var c = await GetByIdAsync(id) ?? throw new NotFoundException($"Complaint {id} not found");
        _ctx.Complaints.Remove(c);
        await _ctx.SaveChangesAsync();
    }
}
