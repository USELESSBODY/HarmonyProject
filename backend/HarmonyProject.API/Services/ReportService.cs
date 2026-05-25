using HarmonyProject.API.Data;
using HarmonyProject.API.Enums;
using HarmonyProject.API.Models;
using HarmonyProject.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace HarmonyProject.API.Services;

public class ReportService : IReportService
{
    private readonly AppDbContext _ctx;

    public ReportService(AppDbContext ctx)
    {
        _ctx = ctx;
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public async Task<byte[]> GenerateComplaintsReportAsync(string? status, int? deptId)
    {
        var query = _ctx.Complaints
            .Include(c => c.Asset)
            .Include(c => c.Employee).ThenInclude(e => e!.Department)
            .AsQueryable();

        if (!string.IsNullOrEmpty(status) && Enum.TryParse<ComplaintStatus>(status, true, out var parsedStatus))
            query = query.Where(c => c.Status == parsedStatus);

        if (deptId.HasValue)
            query = query.Where(c => c.Employee!.DeptId == deptId.Value);

        var complaints = await query.OrderByDescending(c => c.CreatedAt).ToListAsync();

        var department = deptId.HasValue
            ? await _ctx.Departments.FindAsync(deptId.Value)
            : null;

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2, Unit.Centimetre);
                page.DefaultTextStyle(x => x.FontSize(10).FontFamily("Arial"));

                page.Header().Element(ComposeHeader);

                page.Content().Element(content =>
                {
                    content.Column(col =>
                    {
                        col.Item().PaddingBottom(10).Text($"Report generated: {DateTime.Now:dd/MM/yyyy HH:mm}")
                            .FontSize(9).FontColor(Colors.Grey.Darken2);

                        if (department != null)
                            col.Item().PaddingBottom(5).Text($"Department: {department.Name}")
                                .FontSize(11).Bold();

                        if (!string.IsNullOrEmpty(status))
                            col.Item().PaddingBottom(5).Text($"Status filter: {status}")
                                .FontSize(11).Bold();

                        col.Item().PaddingBottom(15).Text($"Total complaints: {complaints.Count}")
                            .FontSize(11).Bold();

                        // Summary table
                        col.Item().Table(table =>
                        {
                            table.ColumnsDefinition(c =>
                            {
                                c.ConstantColumn(50);
                                c.RelativeColumn(3);
                                c.RelativeColumn(2);
                                c.RelativeColumn(2);
                                c.RelativeColumn(2);
                                c.ConstantColumn(80);
                            });

                            // Header row
                            table.Header(header =>
                            {
                                header.Cell().Background(Colors.Teal.Darken2).Padding(5)
                                    .Text("ID").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Teal.Darken2).Padding(5)
                                    .Text("Title").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Teal.Darken2).Padding(5)
                                    .Text("Employee").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Teal.Darken2).Padding(5)
                                    .Text("Department").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Teal.Darken2).Padding(5)
                                    .Text("Asset").FontColor(Colors.White).Bold();
                                header.Cell().Background(Colors.Teal.Darken2).Padding(5)
                                    .Text("Status").FontColor(Colors.White).Bold();
                            });

                            // Data rows
                            for (int i = 0; i < complaints.Count; i++)
                            {
                                var c = complaints[i];
                                var bg = i % 2 == 0 ? Colors.White : Colors.Grey.Lighten4;

                                table.Cell().Background(bg).Padding(5).Text($"#{c.ComplaintId}");
                                table.Cell().Background(bg).Padding(5).Text(c.Title);
                                table.Cell().Background(bg).Padding(5).Text(c.Employee?.Name ?? "-");
                                table.Cell().Background(bg).Padding(5).Text(c.Employee?.Department?.Name ?? "-");
                                table.Cell().Background(bg).Padding(5).Text(c.Asset?.Name ?? "-");
                                table.Cell().Background(bg).Padding(5)
                                    .Text(c.Status.ToString()).FontColor(StatusColor(c.Status));
                            }
                        });

                        // Status summary
                        col.Item().PaddingTop(20).Text("Status Summary").FontSize(12).Bold();
                        col.Item().PaddingTop(5).Table(t =>
                        {
                            t.ColumnsDefinition(c => { c.RelativeColumn(); c.ConstantColumn(60); });
                            t.Header(h =>
                            {
                                h.Cell().Background(Colors.Grey.Lighten2).Padding(5).Text("Status").Bold();
                                h.Cell().Background(Colors.Grey.Lighten2).Padding(5).Text("Count").Bold();
                            });
                            var groups = complaints.GroupBy(c => c.Status).OrderBy(g => g.Key.ToString());
                            foreach (var g in groups)
                            {
                                t.Cell().Padding(5).Text(g.Key.ToString());
                                t.Cell().Padding(5).Text(g.Count().ToString());
                            }
                        });
                    });
                });

                page.Footer().AlignCenter().Text(x =>
                {
                    x.Span("Asset Complaint Hub — Page ");
                    x.CurrentPageNumber();
                    x.Span(" of ");
                    x.TotalPages();
                });
            });
        });

        return document.GeneratePdf();
    }

    private static void ComposeHeader(IContainer container)
    {
        container.Row(row =>
        {
            row.RelativeItem().Column(col =>
            {
                col.Item().Text("Asset Complaint Hub").FontSize(20).Bold().FontColor(Colors.Teal.Darken2);
                col.Item().Text("Complaints Report").FontSize(13).FontColor(Colors.Grey.Darken2);
            });
        });
        container.PaddingBottom(10);
    }

    private static string StatusColor(ComplaintStatus s) => s switch
    {
        ComplaintStatus.NEW         => Colors.Blue.Darken2,
        ComplaintStatus.IN_REVIEW   => Colors.Orange.Darken2,
        ComplaintStatus.IN_PROGRESS => Colors.Purple.Darken2,
        ComplaintStatus.RESOLVED    => Colors.Green.Darken2,
        ComplaintStatus.CLOSED      => Colors.Grey.Darken2,
        ComplaintStatus.REJECTED    => Colors.Red.Darken2,
        _                           => Colors.Black
    };
}
