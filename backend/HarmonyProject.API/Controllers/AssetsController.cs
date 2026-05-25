using System.Security.Claims;
using HarmonyProject.API.Data;
using HarmonyProject.API.DTOs.Complaint;
using HarmonyProject.API.Helpers.Exceptions;
using HarmonyProject.API.Models;
using HarmonyProject.API.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HarmonyProject.API.Enums;


namespace HarmonyProject.API.Controllers;

[ApiController]
[Route("api/assets")]
[Authorize]
public class AssetsController : ControllerBase
{
    private readonly IAssetRepository _repo;
    private readonly AppDbContext _ctx;

    public AssetsController(IAssetRepository repo, AppDbContext ctx)
    {
        _repo = repo;
        _ctx = ctx;
    }

    [HttpGet]
    [Authorize(Roles = "ADMIN,DEPT_RESPONSIBLE")]
    public async Task<IActionResult> GetAll()
    {
        var assets = await _repo.GetAllAsync();
        return Ok(await MapAssetsAsync(assets));
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMine()
    {
        var emplId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var assets = await _repo.GetByEmployeeAsync(emplId);
        return Ok(await MapAssetsAsync(assets));
    }

    [HttpGet("employee/{emplId}")]
    [Authorize(Roles = "ADMIN,DEPT_RESPONSIBLE")]
    public async Task<IActionResult> GetByEmployee(int emplId)
    {
        var assets = await _repo.GetByEmployeeAsync(emplId);
        return Ok(await MapAssetsAsync(assets));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var asset = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Asset {id} not found.");
        var mapped = await MapAssetsAsync(new[] { asset });
        return Ok(mapped.First());
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Create([FromBody] CreateAssetDto dto)
    {
        var asset = new Asset { Name = dto.Name, SerialNumber = dto.SerialNumber, EmplId = dto.EmplId };
        var created = await _repo.CreateAsync(asset);
        return CreatedAtAction(nameof(GetById), new { id = created.AssetId }, created);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAssetDto dto)
    {
        var asset = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Asset {id} not found.");
        if (dto.Name != null) asset.Name = dto.Name;
        if (dto.SerialNumber != null) asset.SerialNumber = dto.SerialNumber;
        if (dto.EmplId.HasValue) asset.EmplId = dto.EmplId.Value;
        return Ok(await _repo.UpdateAsync(asset));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Delete(int id)
    {
        await _repo.DeleteAsync(id);
        return NoContent();
    }

    private async Task<IEnumerable<AssetResponseDto>> MapAssetsAsync(IEnumerable<Asset> assets)
    {
        var activeStatuses = new[] { 
        ComplaintStatus.NEW, ComplaintStatus.IN_REVIEW, ComplaintStatus.IN_PROGRESS 
    };
    var result = new List<AssetResponseDto>();
    foreach (var a in assets)
    {
        var hasActive = await _ctx.Complaints
            .AnyAsync(c => c.AssetId == a.AssetId && activeStatuses.Contains(c.Status));
        result.Add(new AssetResponseDto
        {
            AssetId = a.AssetId,
            Name = a.Name,
            SerialNumber = a.SerialNumber,
            EmplId = a.EmplId,
            HasActiveComplaint = hasActive
        });
    }
    return result;
    }
}
