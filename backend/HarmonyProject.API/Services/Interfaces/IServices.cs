using HarmonyProject.API.DTOs.Auth;
using HarmonyProject.API.DTOs.Complaint;
using HarmonyProject.API.DTOs.Employee;

namespace HarmonyProject.API.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
}

public interface IComplaintService
{
    Task<IEnumerable<ComplaintResponseDto>> GetAllAsync(int callerId, string callerRole, int callerDeptId);
    Task<ComplaintResponseDto> GetByIdAsync(int id, int callerId, string callerRole);
    Task<IEnumerable<ComplaintResponseDto>> GetMyComplaintsAsync(int emplId);
    Task<ComplaintResponseDto> CreateAsync(CreateComplaintDto dto, int emplId);
    Task<ComplaintResponseDto> UpdateStatusAsync(int complaintId, UpdateComplaintStatusDto dto, int callerId, string callerRole, int callerDeptId);
    Task<CommentResponseDto> AddCommentAsync(int complaintId, AddCommentDto dto, int callerId);
    Task DeleteAsync(int complaintId, int callerId, string callerRole);
}

public interface IReportService
{
    Task<byte[]> GenerateComplaintsReportAsync(string? status, int? deptId);
}
