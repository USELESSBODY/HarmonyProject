using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HarmonyProject.API.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Asset",
                columns: table => new
                {
                    asset_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    name = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    serial_number = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    empl_id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Asset", x => x.asset_id);
                });

            migrationBuilder.CreateTable(
                name: "Complaint",
                columns: table => new
                {
                    complaint_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    status = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    asset_id = table.Column<int>(type: "int", nullable: false),
                    empl_id = table.Column<int>(type: "int", nullable: false),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    updated_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Complaint", x => x.complaint_id);
                    table.ForeignKey(
                        name: "FK_Complaint_Asset_asset_id",
                        column: x => x.asset_id,
                        principalTable: "Asset",
                        principalColumn: "asset_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "ComplaintComment",
                columns: table => new
                {
                    comment_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    complaint_id = table.Column<int>(type: "int", nullable: false),
                    empl_id = table.Column<int>(type: "int", nullable: false),
                    message = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ComplaintComment", x => x.comment_id);
                    table.ForeignKey(
                        name: "FK_ComplaintComment_Complaint_complaint_id",
                        column: x => x.complaint_id,
                        principalTable: "Complaint",
                        principalColumn: "complaint_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ComplaintWorkflow",
                columns: table => new
                {
                    workflow_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    complaint_id = table.Column<int>(type: "int", nullable: false),
                    empl_id = table.Column<int>(type: "int", nullable: false),
                    old_status = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    current_status = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    changed_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ComplaintWorkflow", x => x.workflow_id);
                    table.ForeignKey(
                        name: "FK_ComplaintWorkflow_Complaint_complaint_id",
                        column: x => x.complaint_id,
                        principalTable: "Complaint",
                        principalColumn: "complaint_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Department",
                columns: table => new
                {
                    dept_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    responsible_empl_id = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Department", x => x.dept_id);
                });

            migrationBuilder.CreateTable(
                name: "Employee",
                columns: table => new
                {
                    empl_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    name = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    email = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    password_hash = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    role = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    dept_id = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Employee", x => x.empl_id);
                    table.ForeignKey(
                        name: "FK_Employee_Department_dept_id",
                        column: x => x.dept_id,
                        principalTable: "Department",
                        principalColumn: "dept_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Asset_empl_id",
                table: "Asset",
                column: "empl_id");

            migrationBuilder.CreateIndex(
                name: "IX_Asset_serial_number",
                table: "Asset",
                column: "serial_number",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Complaint_asset_id",
                table: "Complaint",
                column: "asset_id");

            migrationBuilder.CreateIndex(
                name: "IX_Complaint_empl_id",
                table: "Complaint",
                column: "empl_id");

            migrationBuilder.CreateIndex(
                name: "IX_ComplaintComment_complaint_id",
                table: "ComplaintComment",
                column: "complaint_id");

            migrationBuilder.CreateIndex(
                name: "IX_ComplaintComment_empl_id",
                table: "ComplaintComment",
                column: "empl_id");

            migrationBuilder.CreateIndex(
                name: "IX_ComplaintWorkflow_complaint_id",
                table: "ComplaintWorkflow",
                column: "complaint_id");

            migrationBuilder.CreateIndex(
                name: "IX_ComplaintWorkflow_empl_id",
                table: "ComplaintWorkflow",
                column: "empl_id");

            migrationBuilder.CreateIndex(
                name: "IX_Department_responsible_empl_id",
                table: "Department",
                column: "responsible_empl_id");

            migrationBuilder.CreateIndex(
                name: "IX_Employee_dept_id",
                table: "Employee",
                column: "dept_id");

            migrationBuilder.CreateIndex(
                name: "IX_Employee_email",
                table: "Employee",
                column: "email",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Asset_Employee_empl_id",
                table: "Asset",
                column: "empl_id",
                principalTable: "Employee",
                principalColumn: "empl_id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Complaint_Employee_empl_id",
                table: "Complaint",
                column: "empl_id",
                principalTable: "Employee",
                principalColumn: "empl_id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ComplaintComment_Employee_empl_id",
                table: "ComplaintComment",
                column: "empl_id",
                principalTable: "Employee",
                principalColumn: "empl_id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ComplaintWorkflow_Employee_empl_id",
                table: "ComplaintWorkflow",
                column: "empl_id",
                principalTable: "Employee",
                principalColumn: "empl_id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Department_Employee_responsible_empl_id",
                table: "Department",
                column: "responsible_empl_id",
                principalTable: "Employee",
                principalColumn: "empl_id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Department_Employee_responsible_empl_id",
                table: "Department");

            migrationBuilder.DropTable(
                name: "ComplaintComment");

            migrationBuilder.DropTable(
                name: "ComplaintWorkflow");

            migrationBuilder.DropTable(
                name: "Complaint");

            migrationBuilder.DropTable(
                name: "Asset");

            migrationBuilder.DropTable(
                name: "Employee");

            migrationBuilder.DropTable(
                name: "Department");
        }
    }
}
