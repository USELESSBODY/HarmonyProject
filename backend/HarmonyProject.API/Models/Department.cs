using HarmonyProject.API.Enums;

namespace HarmonyProject.API.Models;

public class Department
{
    public int DeptId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int? ResponsibleEmplId { get; set; }

    public Employee? Responsible { get; set; }
    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
}
