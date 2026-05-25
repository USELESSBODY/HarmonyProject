-- ============================================
-- Asset Complaint Hub - Schema
-- SQL Server / LocalDB
-- ============================================

CREATE DATABASE HarmonyProjectDB;
GO

USE HarmonyProjectDB;
GO

-- DEPARTMENT
CREATE TABLE Department (
    dept_id     INT IDENTITY(1,1) PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    responsible_empl_id INT NULL  -- set after Employee is populated
);
GO

-- EMPLOYEE
CREATE TABLE Employee (
    empl_id   INT IDENTITY(1,1) PRIMARY KEY,
    name      VARCHAR(150) NOT NULL,
    email     VARCHAR(200) NOT NULL UNIQUE,
    password_hash VARCHAR(500) NOT NULL,
    role      VARCHAR(30)  NOT NULL CHECK (role IN ('USER','DEPT_RESPONSIBLE','ADMIN')),
    dept_id   INT NOT NULL,
    CONSTRAINT FK_Employee_Department FOREIGN KEY (dept_id) REFERENCES Department(dept_id)
);
GO

-- Add FK from Department to Employee (responsible)
ALTER TABLE Department
    ADD CONSTRAINT FK_Department_Responsible
    FOREIGN KEY (responsible_empl_id) REFERENCES Employee(empl_id);
GO

-- ASSET
CREATE TABLE Asset (
    asset_id      INT IDENTITY(1,1) PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    empl_id       INT NOT NULL,
    CONSTRAINT FK_Asset_Employee FOREIGN KEY (empl_id) REFERENCES Employee(empl_id)
);
GO

-- COMPLAINT
CREATE TABLE Complaint (
    complaint_id INT IDENTITY(1,1) PRIMARY KEY,
    title        VARCHAR(200) NOT NULL,
    description  NVARCHAR(MAX) NOT NULL,
    status       VARCHAR(30) NOT NULL DEFAULT 'NEW'
                 CHECK (status IN ('NEW','IN_REVIEW','IN_PROGRESS','RESOLVED','CLOSED','REJECTED')),
    asset_id     INT NOT NULL,
    empl_id      INT NOT NULL,
    created_at   DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at   DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Complaint_Asset    FOREIGN KEY (asset_id) REFERENCES Asset(asset_id),
    CONSTRAINT FK_Complaint_Employee FOREIGN KEY (empl_id)  REFERENCES Employee(empl_id)
);
GO

-- COMPLAINT_COMMENT
CREATE TABLE ComplaintComment (
    comment_id   INT IDENTITY(1,1) PRIMARY KEY,
    complaint_id INT NOT NULL,
    empl_id      INT NOT NULL,
    message      NVARCHAR(MAX) NOT NULL,
    created_at   DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Comment_Complaint FOREIGN KEY (complaint_id) REFERENCES Complaint(complaint_id),
    CONSTRAINT FK_Comment_Employee  FOREIGN KEY (empl_id)      REFERENCES Employee(empl_id)
);
GO

-- COMPLAINT_WORKFLOW
CREATE TABLE ComplaintWorkflow (
    workflow_id    INT IDENTITY(1,1) PRIMARY KEY,
    complaint_id   INT NOT NULL,
    empl_id        INT NOT NULL,
    old_status     VARCHAR(30) NULL,
    current_status VARCHAR(30) NOT NULL,
    changed_at     DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Workflow_Complaint FOREIGN KEY (complaint_id) REFERENCES Complaint(complaint_id),
    CONSTRAINT FK_Workflow_Employee  FOREIGN KEY (empl_id)      REFERENCES Employee(empl_id)
);
GO
