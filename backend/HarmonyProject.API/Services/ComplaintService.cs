using HarmonyProject.API.Data;
using HarmonyProject.API.DTOs.Complaint;
using HarmonyProject.API.Enums;
using HarmonyProject.API.Helpers.Exceptions;
using HarmonyProject.API.Models;
using HarmonyProject.API.Repositories.Interfaces;
using HarmonyProject.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace HarmonyProject.API.Services;

public class ComplaintService : IComplaintService
{
    private readonly IComplaintRepository _repo;
    private readonly IAssetRepository _assetRepo;
    private readonly AppDbContext _ctx;

    public ComplaintService(IComplaintRepository repo, IAssetRepository assetRepo, AppDbContext ctx)
    {
        _repo = repo;
        _assetRepo = assetRepo;
        _ctx = ctx;
    }

    public async Task<IEnumerable<ComplaintResponseDto>> GetAllAsync(int callerId, string callerRole, int callerDeptId)
    {
        IEnumerable<Complaint> complaints;
        if (callerRole == "ADMIN")
            complaints = await _repo.GetAllAsync();
        else if (callerRole == "DEPT_RESPONSIBLE")
            complaints = await _repo.GetByDepartmentAsync(callerDeptId);
        else
            complaints = await _repo.GetByEmployeeAsync(callerId);

        return complaints.Select(Map);
    }

    public async Task<ComplaintResponseDto> GetByIdAsync(int id, int callerId, string callerRole)
    {
        var c = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Complaint {id} not found.");

        if (callerRole == "USER" && c.EmplId != callerId)
            throw new UnauthorizedException("Access denied.");

        if (callerRole == "DEPT_RESPONSIBLE" && c.Employee?.DeptId != GetDeptId(callerId))
            throw new UnauthorizedException("Access denied.");

        return Map(c);
    }

    public async Task<IEnumerable<ComplaintResponseDto>> GetMyComplaintsAsync(int emplId)
    {
        var complaints = await _repo.GetByEmployeeAsync(emplId);
        return complaints.Select(Map);
    }

    public async Task<ComplaintResponseDto> CreateAsync(CreateComplaintDto dto, int emplId)
    {
        var asset = await _assetRepo.GetByIdAsync(dto.AssetId)
            ?? throw new NotFoundException($"Asset {dto.AssetId} not found.");

        if (asset.EmplId != emplId)
            throw new ValidationException("You can only file complaints for your own assets.");

        var complaint = new Complaint
        {
            Title = dto.Title,
            Description = dto.Description,
            Status = ComplaintStatus.NEW,
            AssetId = dto.AssetId,
            EmplId = emplId,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        var created = await _repo.CreateAsync(complaint);

        // Add initial workflow entry
        _ctx.ComplaintWorkflows.Add(new ComplaintWorkflow
        {
            ComplaintId = created.ComplaintId,
            EmplId = emplId,
            OldStatus = null,
            CurrentStatus = ComplaintStatus.NEW,
            ChangedAt = DateTime.UtcNow
        });
        await _ctx.SaveChangesAsync();

        return Map((await _repo.GetByIdAsync(created.ComplaintId))!);
    }

    public async Task<ComplaintResponseDto> UpdateStatusAsync(int complaintId, UpdateComplaintStatusDto dto, int callerId, string callerRole, int callerDeptId)
    {
        var complaint = await _repo.GetByIdAsync(complaintId)
            ?? throw new NotFoundException($"Complaint {complaintId} not found.");

        if (callerRole == "USER")
            throw new UnauthorizedException("Users cannot change complaint status.");

        if (!Enum.TryParse<ComplaintStatus>(dto.Status, true, out var newStatus))
            throw new ValidationException($"Invalid status: {dto.Status}");

        var oldStatus = complaint.Status;
        complaint.Status = newStatus;
        complaint.UpdatedAt = DateTime.UtcNow;

        await _repo.UpdateAsync(complaint);

        _ctx.ComplaintWorkflows.Add(new ComplaintWorkflow
        {
            ComplaintId = complaintId,
            EmplId = callerId,
            OldStatus = oldStatus,
            CurrentStatus = newStatus,
            ChangedAt = DateTime.UtcNow
        });
        await _ctx.SaveChangesAsync();

        return Map((await _repo.GetByIdAsync(complaintId))!);
    }

    public async Task<CommentResponseDto> AddCommentAsync(int complaintId, AddCommentDto dto, int callerId)
    {
        var complaint = await _repo.GetByIdAsync(complaintId)
            ?? throw new NotFoundException($"Complaint {complaintId} not found.");

        var comment = new ComplaintComment
        {
            ComplaintId = complaintId,
            EmplId = callerId,
            Message = dto.Message,
            CreatedAt = DateTime.UtcNow
        };

        _ctx.ComplaintComments.Add(comment);
        await _ctx.SaveChangesAsync();

        var emp = await _ctx.Employees.FindAsync(callerId);

        return new CommentResponseDto
        {
            CommentId = comment.CommentId,
            Message = comment.Message,
            EmplId = callerId,
            EmployeeName = emp?.Name ?? string.Empty,
            EmployeeRole = emp?.Role.ToString() ?? string.Empty,
            CreatedAt = comment.CreatedAt
        };
    }

    public async Task DeleteAsync(int complaintId, int callerId, string callerRole)
    {
        var complaint = await _repo.GetByIdAsync(complaintId)
            ?? throw new NotFoundException($"Complaint {complaintId} not found.");

        if (callerRole == "USER" && complaint.EmplId != callerId)
            throw new UnauthorizedException("You can only delete your own complaints.");

        await _repo.DeleteAsync(complaintId);
    }

    private int GetDeptId(int emplId)
    {
        return _ctx.Employees.Where(e => e.EmplId == emplId).Select(e => e.DeptId).FirstOrDefault();
    }

    private static ComplaintResponseDto Map(Complaint c) => new()
    {
        ComplaintId = c.ComplaintId,
        Title = c.Title,
        Description = c.Description,
        Status = c.Status.ToString(),
        AssetId = c.AssetId,
        AssetName = c.Asset?.Name ?? string.Empty,
        AssetSerialNumber = c.Asset?.SerialNumber ?? string.Empty,
        EmplId = c.EmplId,
        EmployeeName = c.Employee?.Name ?? string.Empty,
        EmployeeEmail = c.Employee?.Email ?? string.Empty,
        DepartmentName = c.Employee?.Department?.Name ?? string.Empty,
        CreatedAt = c.CreatedAt,
        UpdatedAt = c.UpdatedAt,
        Comments = c.Comments.OrderBy(cm => cm.CreatedAt).Select(cm => new CommentResponseDto
        {
            CommentId = cm.CommentId,
            Message = cm.Message,
            EmplId = cm.EmplId,
            EmployeeName = cm.Employee?.Name ?? string.Empty,
            EmployeeRole = cm.Employee?.Role.ToString() ?? string.Empty,
            CreatedAt = cm.CreatedAt
        }).ToList(),
        Workflows = c.Workflows.OrderBy(w => w.ChangedAt).Select(w => new WorkflowResponseDto
        {
            WorkflowId = w.WorkflowId,
            OldStatus = w.OldStatus?.ToString(),
            CurrentStatus = w.CurrentStatus.ToString(),
            ChangedBy = w.Employee?.Name ?? string.Empty,
            ChangedAt = w.ChangedAt
        }).ToList()
    };
}
