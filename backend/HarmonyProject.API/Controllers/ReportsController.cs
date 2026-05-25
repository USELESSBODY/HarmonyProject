using HarmonyProject.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HarmonyProject.API.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize(Roles = "ADMIN,DEPT_RESPONSIBLE")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _svc;
    public ReportsController(IReportService svc) => _svc = svc;

    [HttpGet("complaints")]
    public async Task<IActionResult> GenerateComplaintsReport(
        [FromQuery] string? status,
        [FromQuery] int? deptId)
    {
        var pdf = await _svc.GenerateComplaintsReportAsync(status, deptId);
        var fileName = $"complaints_report_{DateTime.Now:yyyyMMdd_HHmm}.pdf";
        return File(pdf, "application/pdf", fileName);
    }
}
