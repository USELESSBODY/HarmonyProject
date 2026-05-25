using HarmonyProject.API.Enums;

namespace HarmonyProject.API.Models;

public class Complaint
{
    public int ComplaintId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public ComplaintStatus Status { get; set; } = ComplaintStatus.NEW;
    public int AssetId { get; set; }
    public int EmplId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public Asset? Asset { get; set; }
    public Employee? Employee { get; set; }
    public ICollection<ComplaintComment> Comments { get; set; } = new List<ComplaintComment>();
    public ICollection<ComplaintWorkflow> Workflows { get; set; } = new List<ComplaintWorkflow>();
}
