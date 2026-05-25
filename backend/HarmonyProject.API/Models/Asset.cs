namespace HarmonyProject.API.Models;

public class Asset
{
    public int AssetId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string SerialNumber { get; set; } = string.Empty;
    public int EmplId { get; set; }

    public Employee? Employee { get; set; }
    public ICollection<Complaint> Complaints { get; set; } = new List<Complaint>();
}
