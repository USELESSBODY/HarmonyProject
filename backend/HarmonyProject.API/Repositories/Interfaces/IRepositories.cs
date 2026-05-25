using HarmonyProject.API.Models;

namespace HarmonyProject.API.Repositories.Interfaces;

public interface IEmployeeRepository
{
    Task<Employee?> GetByIdAsync(int id);
    Task<Employee?> GetByEmailAsync(string email);
    Task<IEnumerable<Employee>> GetAllAsync();
    Task<IEnumerable<Employee>> GetByDepartmentAsync(int deptId);
    Task<Employee> CreateAsync(Employee employee);
    Task<Employee> UpdateAsync(Employee employee);
    Task DeleteAsync(int id);
}

public interface IComplaintRepository
{
    Task<Complaint?> GetByIdAsync(int id);
    Task<IEnumerable<Complaint>> GetAllAsync();
    Task<IEnumerable<Complaint>> GetByEmployeeAsync(int emplId);
    Task<IEnumerable<Complaint>> GetByDepartmentAsync(int deptId);
    Task<Complaint> CreateAsync(Complaint complaint);
    Task<Complaint> UpdateAsync(Complaint complaint);
    Task DeleteAsync(int id);
}

public interface IAssetRepository
{
    Task<Asset?> GetByIdAsync(int id);
    Task<IEnumerable<Asset>> GetAllAsync();
    Task<IEnumerable<Asset>> GetByEmployeeAsync(int emplId);
    Task<Asset> CreateAsync(Asset asset);
    Task<Asset> UpdateAsync(Asset asset);
    Task DeleteAsync(int id);
}
