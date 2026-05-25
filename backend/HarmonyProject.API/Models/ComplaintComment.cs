namespace HarmonyProject.API.Models;

public class ComplaintComment
{
    public int CommentId { get; set; }
    public int ComplaintId { get; set; }
    public int EmplId { get; set; }
    public string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Complaint? Complaint { get; set; }
    public Employee? Employee { get; set; }
}
