-- ============================================================================
-- HRM Leave & Overtime Management System - SQL Server Schema
-- Database: HRM_LeaveOvertime
-- ============================================================================

IF OBJECT_ID('dbo.Notifications', 'U') IS NOT NULL DROP TABLE dbo.Notifications;
IF OBJECT_ID('dbo.ApprovalHistory', 'U') IS NOT NULL DROP TABLE dbo.ApprovalHistory;
IF OBJECT_ID('dbo.ApprovalSteps', 'U') IS NOT NULL DROP TABLE dbo.ApprovalSteps;
IF OBJECT_ID('dbo.Requests', 'U') IS NOT NULL DROP TABLE dbo.Requests;
IF OBJECT_ID('dbo.WorkflowRules', 'U') IS NOT NULL DROP TABLE dbo.WorkflowRules;
IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
IF OBJECT_ID('dbo.Departments', 'U') IS NOT NULL DROP TABLE dbo.Departments;
GO

CREATE TABLE dbo.Departments (
    id INT IDENTITY(1,1) PRIMARY KEY,
    code NVARCHAR(20) NOT NULL UNIQUE,
    name NVARCHAR(150) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE dbo.Users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    employee_code NVARCHAR(20) NOT NULL UNIQUE,
    name NVARCHAR(120) NOT NULL,
    email NVARCHAR(150) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    role NVARCHAR(20) NOT NULL CHECK (role IN ('employee', 'manager', 'hr', 'admin')),
    department_id INT NOT NULL REFERENCES dbo.Departments(id),
    position NVARCHAR(120) NOT NULL,
    avatar NVARCHAR(500) NULL,
    annual_leave_total DECIMAL(5,1) NOT NULL DEFAULT 14.0,
    annual_leave_used DECIMAL(5,1) NOT NULL DEFAULT 0.0,
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE dbo.WorkflowRules (
    id INT IDENTITY(1,1) PRIMARY KEY,
    code NVARCHAR(40) NOT NULL UNIQUE,
    name NVARCHAR(150) NOT NULL,
    request_type NVARCHAR(20) NOT NULL CHECK (request_type IN ('leave', 'overtime')),
    min_threshold DECIMAL(5,1) NOT NULL DEFAULT 0,
    max_threshold DECIMAL(5,1) NULL,
    chain_json NVARCHAR(200) NOT NULL,
    description NVARCHAR(255) NULL,
    is_active BIT NOT NULL DEFAULT 1
);
GO

CREATE TABLE dbo.Requests (
    id INT IDENTITY(1,1) PRIMARY KEY,
    request_code NVARCHAR(30) NOT NULL UNIQUE,
    user_id INT NOT NULL REFERENCES dbo.Users(id),
    created_by_id INT NOT NULL REFERENCES dbo.Users(id),
    type NVARCHAR(20) NOT NULL CHECK (type IN ('leave', 'overtime')),
    leave_type NVARCHAR(20) NULL CHECK (leave_type IN ('annual', 'sick', 'personal', 'unpaid') OR leave_type IS NULL),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_count DECIMAL(5,1) NOT NULL DEFAULT 0,
    hours_count DECIMAL(5,1) NOT NULL DEFAULT 0,
    reason NVARCHAR(500) NOT NULL,
    status NVARCHAR(20) NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    current_step INT NOT NULL DEFAULT 1,
    total_steps INT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE dbo.ApprovalSteps (
    id INT IDENTITY(1,1) PRIMARY KEY,
    request_id INT NOT NULL REFERENCES dbo.Requests(id) ON DELETE CASCADE,
    step_order INT NOT NULL,
    approver_role NVARCHAR(20) NOT NULL CHECK (approver_role IN ('manager', 'hr', 'admin')),
    approver_id INT NULL REFERENCES dbo.Users(id),
    status NVARCHAR(20) NOT NULL CHECK (status IN ('waiting', 'pending', 'approved', 'rejected', 'skipped')),
    comment NVARCHAR(500) NULL,
    acted_at DATETIME2 NULL
);
GO

CREATE TABLE dbo.ApprovalHistory (
    id INT IDENTITY(1,1) PRIMARY KEY,
    request_id INT NOT NULL REFERENCES dbo.Requests(id) ON DELETE CASCADE,
    actor_id INT NOT NULL REFERENCES dbo.Users(id),
    actor_role NVARCHAR(20) NOT NULL,
    action NVARCHAR(20) NOT NULL CHECK (action IN ('submitted', 'approved', 'rejected', 'cancelled')),
    step_order INT NULL,
    comment NVARCHAR(500) NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE dbo.Notifications (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL REFERENCES dbo.Users(id) ON DELETE CASCADE,
    type NVARCHAR(20) NOT NULL CHECK (type IN ('leave', 'overtime', 'approval', 'system')),
    title NVARCHAR(200) NOT NULL,
    message NVARCHAR(500) NOT NULL,
    related_request_id INT NULL REFERENCES dbo.Requests(id) ON DELETE SET NULL,
    is_read BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE INDEX IX_Users_Role_Dept ON dbo.Users(role, department_id);
CREATE INDEX IX_Requests_User_Status ON dbo.Requests(user_id, status, type);
CREATE INDEX IX_Requests_Dates ON dbo.Requests(start_date, end_date);
CREATE INDEX IX_ApprovalSteps_Req_Order ON dbo.ApprovalSteps(request_id, step_order);
CREATE INDEX IX_ApprovalHistory_Req ON dbo.ApprovalHistory(request_id, created_at);
CREATE INDEX IX_Notifications_User_Read ON dbo.Notifications(user_id, is_read, created_at DESC);
GO
