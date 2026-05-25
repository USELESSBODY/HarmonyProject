namespace HarmonyProject.API.DTOs.Complaint;

public class CreateComplaintDto
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int AssetId { get; set; }
}

public class UpdateComplaintStatusDto
{
    public string Status { get; set; } = string.Empty;
}

public class AddCommentDto
{
    public string Message { get; set; } = string.Empty;
}

public class ComplaintResponseDto
{
    public int ComplaintId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int AssetId { get; set; }
    public string AssetName { get; set; } = string.Empty;
    public string AssetSerialNumber { get; set; } = string.Empty;
    public int EmplId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string EmployeeEmail { get; set; } = string.Empty;
    public string DepartmentName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public List<CommentResponseDto> Comments { get; set; } = new();
    public List<WorkflowResponseDto> Workflows { get; set; } = new();
}

public class CommentResponseDto
{
    public int CommentId { get; set; }
    public string Message { get; set; } = string.Empty;
    public int EmplId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string EmployeeRole { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class WorkflowResponseDto
{
    public int WorkflowId { get; set; }
    public string? OldStatus { get; set; }
    public string CurrentStatus { get; set; } = string.Empty;
    public string ChangedBy { get; set; } = string.Empty;
    public DateTime ChangedAt { get; set; }
}

public class AssetResponseDto
{
    public int AssetId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string SerialNumber { get; set; } = string.Empty;
    public int EmplId { get; set; }
    public bool HasActiveComplaint { get; set; }
}

public class CreateAssetDto
{
    public string Name { get; set; } = string.Empty;
    public string SerialNumber { get; set; } = string.Empty;
    public int EmplId { get; set; }
}

public class UpdateAssetDto
{
    public string? Name { get; set; }
    public string? SerialNumber { get; set; }
    public int? EmplId { get; set; }
}
