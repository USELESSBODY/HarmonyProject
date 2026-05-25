using HarmonyProject.API.Enums;

namespace HarmonyProject.API.Models;

public class Employee
{
    public int EmplId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public int DeptId { get; set; }

    public Department? Department { get; set; }
    public ICollection<Asset> Assets { get; set; } = new List<Asset>();
    public ICollection<Complaint> Complaints { get; set; } = new List<Complaint>();
    public ICollection<ComplaintComment> Comments { get; set; } = new List<ComplaintComment>();
    public ICollection<ComplaintWorkflow> WorkflowChanges { get; set; } = new List<ComplaintWorkflow>();
}
