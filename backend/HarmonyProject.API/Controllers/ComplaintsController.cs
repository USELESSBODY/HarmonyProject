using System.Security.Claims;
using HarmonyProject.API.DTOs.Complaint;
using HarmonyProject.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HarmonyProject.API.Controllers;

[ApiController]
[Route("api/complaints")]
[Authorize]
public class ComplaintsController : ControllerBase
{
    private readonly IComplaintService _svc;
    public ComplaintsController(IComplaintService svc) => _svc = svc;

    private int CallerId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private string CallerRole => User.FindFirstValue(ClaimTypes.Role)!;
    private int CallerDeptId => int.Parse(User.FindFirstValue("dept_id") ?? "0");

    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await _svc.GetAllAsync(CallerId, CallerRole, CallerDeptId));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id) =>
        Ok(await _svc.GetByIdAsync(id, CallerId, CallerRole));

    [HttpGet("my")]
    public async Task<IActionResult> GetMine() =>
        Ok(await _svc.GetMyComplaintsAsync(CallerId));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateComplaintDto dto)
    {
        var result = await _svc.CreateAsync(dto, CallerId);
        return CreatedAtAction(nameof(GetById), new { id = result.ComplaintId }, result);
    }

    [HttpPatch("{id}/status")]
    [Authorize(Roles = "ADMIN,DEPT_RESPONSIBLE")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateComplaintStatusDto dto) =>
        Ok(await _svc.UpdateStatusAsync(id, dto, CallerId, CallerRole, CallerDeptId));

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _svc.DeleteAsync(id, CallerId, CallerRole);
        return NoContent();
    }
}

[ApiController]
[Route("api/complaints/{complaintId}/comments")]
[Authorize]
public class CommentsController : ControllerBase
{
    private readonly IComplaintService _svc;
    public CommentsController(IComplaintService svc) => _svc = svc;

    private int CallerId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost]
    public async Task<IActionResult> AddComment(int complaintId, [FromBody] AddCommentDto dto) =>
        Ok(await _svc.AddCommentAsync(complaintId, dto, CallerId));
}
