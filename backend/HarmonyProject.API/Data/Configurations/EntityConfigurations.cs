using HarmonyProject.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HarmonyProject.API.Data.Configurations;

public class EmployeeConfiguration : IEntityTypeConfiguration<Employee>
{
    public void Configure(EntityTypeBuilder<Employee> builder)
    {
        builder.ToTable("Employee");
        builder.HasKey(e => e.EmplId);
        builder.Property(e => e.EmplId).HasColumnName("empl_id").ValueGeneratedOnAdd();
        builder.Property(e => e.Name).HasColumnName("name").HasMaxLength(150).IsRequired();
        builder.Property(e => e.Email).HasColumnName("email").HasMaxLength(200).IsRequired();
        builder.Property(e => e.PasswordHash).HasColumnName("password_hash").HasMaxLength(500).IsRequired();
        builder.Property(e => e.Role).HasColumnName("role").HasConversion<string>().HasMaxLength(30).IsRequired();
        builder.Property(e => e.DeptId).HasColumnName("dept_id").IsRequired();
        builder.HasIndex(e => e.Email).IsUnique();

        builder.HasOne(e => e.Department)
               .WithMany(d => d.Employees)
               .HasForeignKey(e => e.DeptId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}

public class DepartmentConfiguration : IEntityTypeConfiguration<Department>
{
    public void Configure(EntityTypeBuilder<Department> builder)
    {
        builder.ToTable("Department");
        builder.HasKey(d => d.DeptId);
        builder.Property(d => d.DeptId).HasColumnName("dept_id").ValueGeneratedOnAdd();
        builder.Property(d => d.Name).HasColumnName("name").HasMaxLength(100).IsRequired();
        builder.Property(d => d.ResponsibleEmplId).HasColumnName("responsible_empl_id");

        builder.HasOne(d => d.Responsible)
               .WithMany()
               .HasForeignKey(d => d.ResponsibleEmplId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}

public class AssetConfiguration : IEntityTypeConfiguration<Asset>
{
    public void Configure(EntityTypeBuilder<Asset> builder)
    {
        builder.ToTable("Asset");
        builder.HasKey(a => a.AssetId);
        builder.Property(a => a.AssetId).HasColumnName("asset_id").ValueGeneratedOnAdd();
        builder.Property(a => a.Name).HasColumnName("name").HasMaxLength(150).IsRequired();
        builder.Property(a => a.SerialNumber).HasColumnName("serial_number").HasMaxLength(100).IsRequired();
        builder.Property(a => a.EmplId).HasColumnName("empl_id").IsRequired();
        builder.HasIndex(a => a.SerialNumber).IsUnique();

        builder.HasOne(a => a.Employee)
               .WithMany(e => e.Assets)
               .HasForeignKey(a => a.EmplId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}

public class ComplaintConfiguration : IEntityTypeConfiguration<Complaint>
{
    public void Configure(EntityTypeBuilder<Complaint> builder)
    {
        builder.ToTable("Complaint");
        builder.HasKey(c => c.ComplaintId);
        builder.Property(c => c.ComplaintId).HasColumnName("complaint_id").ValueGeneratedOnAdd();
        builder.Property(c => c.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
        builder.Property(c => c.Description).HasColumnName("description").IsRequired();
        builder.Property(c => c.Status).HasColumnName("status").HasConversion<string>().HasMaxLength(30).IsRequired();
        builder.Property(c => c.AssetId).HasColumnName("asset_id").IsRequired();
        builder.Property(c => c.EmplId).HasColumnName("empl_id").IsRequired();
        builder.Property(c => c.CreatedAt).HasColumnName("created_at");
        builder.Property(c => c.UpdatedAt).HasColumnName("updated_at");

        builder.HasOne(c => c.Asset)
               .WithMany(a => a.Complaints)
               .HasForeignKey(c => c.AssetId)
               .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(c => c.Employee)
               .WithMany(e => e.Complaints)
               .HasForeignKey(c => c.EmplId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}

public class ComplaintCommentConfiguration : IEntityTypeConfiguration<ComplaintComment>
{
    public void Configure(EntityTypeBuilder<ComplaintComment> builder)
    {
        builder.ToTable("ComplaintComment");
        builder.HasKey(c => c.CommentId);
        builder.Property(c => c.CommentId).HasColumnName("comment_id").ValueGeneratedOnAdd();
        builder.Property(c => c.ComplaintId).HasColumnName("complaint_id").IsRequired();
        builder.Property(c => c.EmplId).HasColumnName("empl_id").IsRequired();
        builder.Property(c => c.Message).HasColumnName("message").IsRequired();
        builder.Property(c => c.CreatedAt).HasColumnName("created_at");

        builder.HasOne(c => c.Complaint)
               .WithMany(comp => comp.Comments)
               .HasForeignKey(c => c.ComplaintId)
               .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(c => c.Employee)
               .WithMany(e => e.Comments)
               .HasForeignKey(c => c.EmplId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}

public class ComplaintWorkflowConfiguration : IEntityTypeConfiguration<ComplaintWorkflow>
{
    public void Configure(EntityTypeBuilder<ComplaintWorkflow> builder)
    {
        builder.ToTable("ComplaintWorkflow");
        builder.HasKey(w => w.WorkflowId);
        builder.Property(w => w.WorkflowId).HasColumnName("workflow_id").ValueGeneratedOnAdd();
        builder.Property(w => w.ComplaintId).HasColumnName("complaint_id").IsRequired();
        builder.Property(w => w.EmplId).HasColumnName("empl_id").IsRequired();
        builder.Property(w => w.OldStatus).HasColumnName("old_status").HasConversion<string?>().HasMaxLength(30);
        builder.Property(w => w.CurrentStatus).HasColumnName("current_status").HasConversion<string>().HasMaxLength(30).IsRequired();
        builder.Property(w => w.ChangedAt).HasColumnName("changed_at");

        builder.HasOne(w => w.Complaint)
               .WithMany(c => c.Workflows)
               .HasForeignKey(w => w.ComplaintId)
               .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(w => w.Employee)
               .WithMany(e => e.WorkflowChanges)
               .HasForeignKey(w => w.EmplId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}
