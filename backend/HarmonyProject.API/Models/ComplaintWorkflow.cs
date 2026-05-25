using HarmonyProject.API.Enums;

namespace HarmonyProject.API.Models;

public class ComplaintWorkflow
{
    public int WorkflowId { get; set; }
    public int ComplaintId { get; set; }
    public int EmplId { get; set; }
    public ComplaintStatus? OldStatus { get; set; }
    public ComplaintStatus CurrentStatus { get; set; }
    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;

    public Complaint? Complaint { get; set; }
    public Employee? Employee { get; set; }
}
