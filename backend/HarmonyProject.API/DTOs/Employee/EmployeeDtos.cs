namespace HarmonyProject.API.DTOs.Employee;

public class CreateEmployeeDto
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Role { get; set; } = "USER";
    public int DeptId { get; set; }
}

public class UpdateEmployeeDto
{
    public string? Name { get; set; }
    public string? Email { get; set; }
    public string? Role { get; set; }
    public int? DeptId { get; set; }
}

public class EmployeeResponseDto
{
    public int EmplId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public int DeptId { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
}

public class DepartmentDto
{
    public int DeptId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int? ResponsibleEmplId { get; set; }
    public string? ResponsibleName { get; set; }
}

public class CreateDepartmentDto
{
    public string Name { get; set; } = string.Empty;
    public int? ResponsibleEmplId { get; set; }
}
