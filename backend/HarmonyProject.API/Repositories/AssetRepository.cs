using HarmonyProject.API.Data;
using HarmonyProject.API.Helpers.Exceptions;
using HarmonyProject.API.Models;
using HarmonyProject.API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HarmonyProject.API.Repositories;

public class AssetRepository : IAssetRepository
{
    private readonly AppDbContext _ctx;
    public AssetRepository(AppDbContext ctx) => _ctx = ctx;

    public async Task<Asset?> GetByIdAsync(int id) =>
        await _ctx.Assets.Include(a => a.Employee).FirstOrDefaultAsync(a => a.AssetId == id);

    public async Task<IEnumerable<Asset>> GetAllAsync() =>
        await _ctx.Assets.Include(a => a.Employee).ToListAsync();

    public async Task<IEnumerable<Asset>> GetByEmployeeAsync(int emplId) =>
        await _ctx.Assets.Include(a => a.Employee).Where(a => a.EmplId == emplId).ToListAsync();

    public async Task<Asset> CreateAsync(Asset asset)
    {
        _ctx.Assets.Add(asset);
        await _ctx.SaveChangesAsync();
        return asset;
    }

    public async Task<Asset> UpdateAsync(Asset asset)
    {
        _ctx.Assets.Update(asset);
        await _ctx.SaveChangesAsync();
        return asset;
    }

    public async Task DeleteAsync(int id)
    {
        var a = await GetByIdAsync(id) ?? throw new NotFoundException($"Asset {id} not found");
        _ctx.Assets.Remove(a);
        await _ctx.SaveChangesAsync();
    }
}
