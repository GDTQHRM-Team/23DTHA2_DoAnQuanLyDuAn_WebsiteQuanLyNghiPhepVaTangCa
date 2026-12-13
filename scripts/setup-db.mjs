import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function loadEnv() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function getSqlClient() {
  const driver = (process.env.DB_DRIVER || 'msnodesqlv8').toLowerCase();
  if (driver === 'tedious') {
    return require('mssql');
  }
  return require('mssql/msnodesqlv8');
}

function buildConfig(database) {
  const driver = (process.env.DB_DRIVER || 'msnodesqlv8').toLowerCase();
  const server = process.env.DB_SERVER || '.\\SQLEXPRESS';
  const odbcDriver = process.env.DB_ODBC_DRIVER || 'ODBC Driver 17 for SQL Server';

  if (driver === 'tedious') {
    return {
      server,
      port: Number(process.env.DB_PORT || 1433),
      database,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      options: {
        encrypt: false,
        trustServerCertificate: true,
      },
    };
  }

  return {
    connectionString: `Driver={${odbcDriver}};Server=${server};Database=${database};Trusted_Connection=yes;`,
  };
}

async function runBatches(pool, sqlText) {
  const batches = sqlText
    .split(/^\s*GO\s*$/gim)
    .map((b) => b.trim())
    .filter(Boolean);
  for (const batch of batches) {
    await pool.request().batch(batch);
  }
}

async function main() {
  loadEnv();
  const sql = await getSqlClient();
  const dbName = process.env.DB_NAME || 'HRM_LeaveOvertime';

  console.log(`Connecting to SQL Server (${process.env.DB_SERVER || '.\\SQLEXPRESS'})...`);
  const masterPool = await new sql.ConnectionPool(buildConfig('master')).connect();

  const dbCheck = await masterPool
    .request()
    .input('dbName', sql.NVarChar(128), dbName)
    .query('SELECT DB_ID(@dbName) AS id');

  if (!dbCheck.recordset[0]?.id) {
    console.log(`Creating database [${dbName}]...`);
    await masterPool.request().batch(`CREATE DATABASE [${dbName}];`);
  } else {
    console.log(`Database [${dbName}] already exists.`);
  }
  await masterPool.close();

  const pool = await new sql.ConnectionPool(buildConfig(dbName)).connect();

  console.log('Applying db/schema.sql...');
  const schemaSql = fs.readFileSync(path.join(process.cwd(), 'db', 'schema.sql'), 'utf8');
  await runBatches(pool, schemaSql);

  console.log('Seeding Departments...');
  const departments = [
    { code: 'ENG', name: 'Kỹ thuật phần mềm' },
    { code: 'HR', name: 'Nhân sự & Đào tạo' },
    { code: 'BIZ', name: 'Kinh doanh & Phát triển' },
    { code: 'EXEC', name: 'Ban Điều hành' },
  ];

  const deptIds = {};
  for (const dept of departments) {
    const res = await pool
      .request()
      .input('code', sql.NVarChar(20), dept.code)
      .input('name', sql.NVarChar(150), dept.name)
      .query(`
        INSERT INTO dbo.Departments (code, name)
        OUTPUT INSERTED.id
        VALUES (@code, @name);
      `);
    deptIds[dept.code] = res.recordset[0].id;
  }

  console.log('Seeding Users (default demo password: 123456)...');
  const demoPasswordHash = hashPassword('123456');

  const users = [
    {
      employeeCode: 'EMP-1042',
      name: 'Nguyễn Văn An',
      email: 'nguyen.van.an@enterprise.vn',
      role: 'employee',
      dept: 'ENG',
      position: 'Frontend Developer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      annualLeaveTotal: 14.0,
      annualLeaveUsed: 2.0,
    },
    {
      employeeCode: 'EMP-1065',
      name: 'Lê Văn Bình',
      email: 'le.van.binh@enterprise.vn',
      role: 'employee',
      dept: 'ENG',
      position: 'Backend Developer',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
      annualLeaveTotal: 14.0,
      annualLeaveUsed: 3.0,
    },
    {
      employeeCode: 'EMP-1088',
      name: 'Đặng Thảo Vy',
      email: 'dang.thao.vy@enterprise.vn',
      role: 'employee',
      dept: 'ENG',
      position: 'QA Engineer',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      annualLeaveTotal: 14.0,
      annualLeaveUsed: 1.0,
    },
    {
      employeeCode: 'EMP-1102',
      name: 'Trịnh Quốc Bảo',
      email: 'trinh.quoc.bao@enterprise.vn',
      role: 'employee',
      dept: 'BIZ',
      position: 'Business Analyst',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
      annualLeaveTotal: 12.0,
      annualLeaveUsed: 1.5,
    },
    {
      employeeCode: 'MGR-0215',
      name: 'Trần Thị Mai',
      email: 'tran.thi.mai@enterprise.vn',
      role: 'manager',
      dept: 'ENG',
      position: 'Trưởng phòng Kỹ thuật',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      annualLeaveTotal: 16.0,
      annualLeaveUsed: 2.0,
    },
    {
      employeeCode: 'MGR-0301',
      name: 'Võ Minh Tuấn',
      email: 'vo.minh.tuan@enterprise.vn',
      role: 'manager',
      dept: 'BIZ',
      position: 'Trưởng phòng Kinh doanh',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
      annualLeaveTotal: 16.0,
      annualLeaveUsed: 0.0,
    },
    {
      employeeCode: 'HR-0089',
      name: 'Lê Hoàng Phúc',
      email: 'le.hoang.phuc@enterprise.vn',
      role: 'hr',
      dept: 'HR',
      position: 'Chuyên viên Nhân sự Cấp cao',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      annualLeaveTotal: 15.0,
      annualLeaveUsed: 1.0,
    },
    {
      employeeCode: 'ADM-0001',
      name: 'Phạm Minh Đức',
      email: 'pham.minh.duc@enterprise.vn',
      role: 'admin',
      dept: 'EXEC',
      position: 'Giám đốc Điều hành & Admin',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      annualLeaveTotal: 18.0,
      annualLeaveUsed: 0.0,
    },
  ];

  const userIds = {};
  for (const u of users) {
    const res = await pool
      .request()
      .input('employee_code', sql.NVarChar(20), u.employeeCode)
      .input('name', sql.NVarChar(120), u.name)
      .input('email', sql.NVarChar(150), u.email)
      .input('password_hash', sql.NVarChar(255), demoPasswordHash)
      .input('role', sql.NVarChar(20), u.role)
      .input('department_id', sql.Int, deptIds[u.dept])
      .input('position', sql.NVarChar(120), u.position)
      .input('avatar', sql.NVarChar(500), u.avatar)
      .input('annual_leave_total', sql.Decimal(5, 1), u.annualLeaveTotal)
      .input('annual_leave_used', sql.Decimal(5, 1), u.annualLeaveUsed)
      .query(`
        INSERT INTO dbo.Users (
          employee_code, name, email, password_hash, role,
          department_id, position, avatar, annual_leave_total, annual_leave_used
        )
        OUTPUT INSERTED.id
        VALUES (
          @employee_code, @name, @email, @password_hash, @role,
          @department_id, @position, @avatar, @annual_leave_total, @annual_leave_used
        );
      `);
    userIds[u.employeeCode] = res.recordset[0].id;
  }

  console.log('Seeding WorkflowRules...');
  const rules = [
    {
      code: 'LEAVE_STANDARD',
      name: 'Nghỉ phép thông thường (≤ 3 ngày)',
      requestType: 'leave',
      minThreshold: 0.5,
      maxThreshold: 3.0,
      chainJson: JSON.stringify(['manager', 'hr']),
      description: 'Cấp 1: Trưởng phòng duyệt, Cấp 2: Nhân sự (HR) xác nhận',
    },
    {
      code: 'LEAVE_LONG',
      name: 'Nghỉ phép dài ngày (> 3 ngày)',
      requestType: 'leave',
      minThreshold: 3.5,
      maxThreshold: null,
      chainJson: JSON.stringify(['manager', 'hr', 'admin']),
      description: 'Cấp 1: Trưởng phòng, Cấp 2: Nhân sự (HR), Cấp 3: Giám đốc phê duyệt',
    },
    {
      code: 'OT_STANDARD',
      name: 'Tăng ca tiêu chuẩn (≤ 4 giờ)',
      requestType: 'overtime',
      minThreshold: 0.5,
      maxThreshold: 4.0,
      chainJson: JSON.stringify(['manager', 'hr']),
      description: 'Cấp 1: Trưởng phòng duyệt, Cấp 2: Nhân sự (HR) đối soát công OT',
    },
    {
      code: 'OT_EXTENDED',
      name: 'Tăng ca đặc biệt (> 4 giờ)',
      requestType: 'overtime',
      minThreshold: 4.5,
      maxThreshold: null,
      chainJson: JSON.stringify(['manager', 'hr', 'admin']),
      description: 'Cấp 1: Trưởng phòng, Cấp 2: HR, Cấp 3: Giám đốc phê duyệt vượt ngưỡng',
    },
  ];

  for (const r of rules) {
    await pool
      .request()
      .input('code', sql.NVarChar(40), r.code)
      .input('name', sql.NVarChar(150), r.name)
      .input('request_type', sql.NVarChar(20), r.requestType)
      .input('min_threshold', sql.Decimal(5, 1), r.minThreshold)
      .input('max_threshold', sql.Decimal(5, 1), r.maxThreshold)
      .input('chain_json', sql.NVarChar(200), r.chainJson)
      .input('description', sql.NVarChar(255), r.description)
      .query(`
        INSERT INTO dbo.WorkflowRules (
          code, name, request_type, min_threshold, max_threshold, chain_json, description
        )
        VALUES (
          @code, @name, @request_type, @min_threshold, @max_threshold, @chain_json, @description
        );
      `);
  }

  console.log('Seeding Requests, ApprovalSteps, ApprovalHistory & Notifications...');

  async function seedRequest(reqData) {
    const reqRes = await pool
      .request()
      .input('request_code', sql.NVarChar(30), reqData.code)
      .input('user_id', sql.Int, userIds[reqData.empCode])
      .input('created_by_id', sql.Int, userIds[reqData.createdByCode || reqData.empCode])
      .input('type', sql.NVarChar(20), reqData.type)
      .input('leave_type', sql.NVarChar(20), reqData.leaveType || null)
      .input('start_date', sql.Date, reqData.startDate)
      .input('end_date', sql.Date, reqData.endDate)
      .input('days_count', sql.Decimal(5, 1), reqData.daysCount || 0)
      .input('hours_count', sql.Decimal(5, 1), reqData.hoursCount || 0)
      .input('reason', sql.NVarChar(500), reqData.reason)
      .input('status', sql.NVarChar(20), reqData.status)
      .input('current_step', sql.Int, reqData.currentStep)
      .input('total_steps', sql.Int, reqData.steps.length)
      .query(`
        INSERT INTO dbo.Requests (
          request_code, user_id, created_by_id, type, leave_type,
          start_date, end_date, days_count, hours_count, reason,
          status, current_step, total_steps
        )
        OUTPUT INSERTED.id
        VALUES (
          @request_code, @user_id, @created_by_id, @type, @leave_type,
          @start_date, @end_date, @days_count, @hours_count, @reason,
          @status, @current_step, @total_steps
        );
      `);
    const reqId = reqRes.recordset[0].id;

    for (let i = 0; i < reqData.steps.length; i++) {
      const st = reqData.steps[i];
      await pool
        .request()
        .input('request_id', sql.Int, reqId)
        .input('step_order', sql.Int, i + 1)
        .input('approver_role', sql.NVarChar(20), st.role)
        .input('approver_id', sql.Int, st.approverCode ? userIds[st.approverCode] : null)
        .input('status', sql.NVarChar(20), st.status)
        .input('comment', sql.NVarChar(500), st.comment || null)
        .input('acted_at', sql.DateTime2, st.acted ? new Date() : null)
        .query(`
          INSERT INTO dbo.ApprovalSteps (
            request_id, step_order, approver_role, approver_id, status, comment, acted_at
          )
          VALUES (
            @request_id, @step_order, @approver_role, @approver_id, @status, @comment, @acted_at
          );
        `);
    }

    for (const h of reqData.history) {
      await pool
        .request()
        .input('request_id', sql.Int, reqId)
        .input('actor_id', sql.Int, userIds[h.actorCode])
        .input('actor_role', sql.NVarChar(20), h.actorRole)
        .input('action', sql.NVarChar(20), h.action)
        .input('step_order', sql.Int, h.stepOrder ?? null)
        .input('comment', sql.NVarChar(500), h.comment || null)
        .query(`
          INSERT INTO dbo.ApprovalHistory (
            request_id, actor_id, actor_role, action, step_order, comment
          )
          VALUES (
            @request_id, @actor_id, @actor_role, @action, @step_order, @comment
          );
        `);
    }

    return reqId;
  }

  // 1. An's pending leave (awaiting Manager Tran Thi Mai) - overlaps with Binh's leave on 2026-12-24
  const req1Id = await seedRequest({
    code: 'LP-2026-001',
    empCode: 'EMP-1042',
    type: 'leave',
    leaveType: 'annual',
    startDate: '2026-12-24',
    endDate: '2026-12-25',
    daysCount: 2.0,
    reason: 'Nghỉ phép về quê cùng gia đình dịp cuối năm',
    status: 'pending',
    currentStep: 1,
    steps: [
      { role: 'manager', status: 'pending' },
      { role: 'hr', status: 'waiting' },
    ],
    history: [
      { actorCode: 'EMP-1042', actorRole: 'employee', action: 'submitted', comment: 'Đã gửi đơn xin nghỉ phép năm (2 ngày)' },
    ],
  });

  // 2. Binh's approved leave on 2026-12-24 (creates real overlap warning for An's request!)
  await seedRequest({
    code: 'LP-2026-002',
    empCode: 'EMP-1065',
    type: 'leave',
    leaveType: 'annual',
    startDate: '2026-12-24',
    endDate: '2026-12-24',
    daysCount: 1.0,
    reason: 'Giải quyết thủ tục hành chính cá nhân',
    status: 'approved',
    currentStep: 2,
    steps: [
      { role: 'manager', approverCode: 'MGR-0215', status: 'approved', comment: 'Đồng ý, đã bàn giao task', acted: true },
      { role: 'hr', approverCode: 'HR-0089', status: 'approved', comment: 'HR xác nhận trừ 1 ngày phép năm', acted: true },
    ],
    history: [
      { actorCode: 'EMP-1065', actorRole: 'employee', action: 'submitted', comment: 'Gửi đơn nghỉ phép 1 ngày' },
      { actorCode: 'MGR-0215', actorRole: 'manager', action: 'approved', stepOrder: 1, comment: 'Đồng ý, đã bàn giao task' },
      { actorCode: 'HR-0089', actorRole: 'hr', action: 'approved', stepOrder: 2, comment: 'HR xác nhận trừ 1 ngày phép năm' },
    ],
  });

  // 3. An's approved past leave (2 days used)
  const req3Id = await seedRequest({
    code: 'LP-2026-003',
    empCode: 'EMP-1042',
    type: 'leave',
    leaveType: 'annual',
    startDate: '2026-11-10',
    endDate: '2026-11-11',
    daysCount: 2.0,
    reason: 'Nghỉ phép giải quyết việc gia đình',
    status: 'approved',
    currentStep: 2,
    steps: [
      { role: 'manager', approverCode: 'MGR-0215', status: 'approved', comment: 'Phê duyệt cấp 1', acted: true },
      { role: 'hr', approverCode: 'HR-0089', status: 'approved', comment: 'Đã ghi nhận phép năm', acted: true },
    ],
    history: [
      { actorCode: 'EMP-1042', actorRole: 'employee', action: 'submitted', comment: 'Nộp đơn nghỉ phép năm' },
      { actorCode: 'MGR-0215', actorRole: 'manager', action: 'approved', stepOrder: 1, comment: 'Phê duyệt cấp 1' },
      { actorCode: 'HR-0089', actorRole: 'hr', action: 'approved', stepOrder: 2, comment: 'Đã ghi nhận phép năm' },
    ],
  });

  // 4. An's approved OT in current month (2026-12)
  await seedRequest({
    code: 'OT-2026-001',
    empCode: 'EMP-1042',
    type: 'overtime',
    startDate: '2026-12-05',
    endDate: '2026-12-05',
    hoursCount: 3.5,
    reason: 'Triển khai release module thông báo Sprint Q4',
    status: 'approved',
    currentStep: 2,
    steps: [
      { role: 'manager', approverCode: 'MGR-0215', status: 'approved', comment: 'Xác nhận OT đúng tiến độ', acted: true },
      { role: 'hr', approverCode: 'HR-0089', status: 'approved', comment: 'Đã đối soát giờ tăng ca', acted: true },
    ],
    history: [
      { actorCode: 'EMP-1042', actorRole: 'employee', action: 'submitted', comment: 'Đăng ký tăng ca 3.5 giờ' },
      { actorCode: 'MGR-0215', actorRole: 'manager', action: 'approved', stepOrder: 1, comment: 'Xác nhận OT đúng tiến độ' },
      { actorCode: 'HR-0089', actorRole: 'hr', action: 'approved', stepOrder: 2, comment: 'Đã đối soát giờ tăng ca' },
    ],
  });

  // 5. Dang Thao Vy's pending OT awaiting Manager Tran Thi Mai
  const req5Id = await seedRequest({
    code: 'OT-2026-002',
    empCode: 'EMP-1088',
    type: 'overtime',
    startDate: '2026-12-16',
    endDate: '2026-12-16',
    hoursCount: 3.0,
    reason: 'Kiểm thử hồi quy trước đợt phát hành v2.1',
    status: 'pending',
    currentStep: 1,
    steps: [
      { role: 'manager', status: 'pending' },
      { role: 'hr', status: 'waiting' },
    ],
    history: [
      { actorCode: 'EMP-1088', actorRole: 'employee', action: 'submitted', comment: 'Đăng ký tăng ca 3 giờ kiểm thử' },
    ],
  });

  // 6. Long leave (> 3 days) by Binh, already approved by Manager, now waiting at HR (Step 2 of 3)
  const req6Id = await seedRequest({
    code: 'LP-2026-004',
    empCode: 'EMP-1065',
    type: 'leave',
    leaveType: 'annual',
    startDate: '2026-12-28',
    endDate: '2027-01-01',
    daysCount: 5.0,
    reason: 'Nghỉ phép dài ngày du lịch cùng gia đình dịp Tết Dương lịch',
    status: 'pending',
    currentStep: 2,
    steps: [
      { role: 'manager', approverCode: 'MGR-0215', status: 'approved', comment: 'Trưởng phòng đồng ý, chuyển HR & Giám đốc duyệt', acted: true },
      { role: 'hr', status: 'pending' },
      { role: 'admin', status: 'waiting' },
    ],
    history: [
      { actorCode: 'EMP-1065', actorRole: 'employee', action: 'submitted', comment: 'Nộp đơn nghỉ phép dài ngày (5 ngày)' },
      { actorCode: 'MGR-0215', actorRole: 'manager', action: 'approved', stepOrder: 1, comment: 'Trưởng phòng đồng ý, chuyển HR & Giám đốc duyệt' },
    ],
  });

  // 7. Long leave (> 3 days) by Trinh Quoc Bao, approved by Manager & HR, waiting at Admin/Giám đốc (Step 3 of 3)
  const req7Id = await seedRequest({
    code: 'LP-2026-005',
    empCode: 'EMP-1102',
    type: 'leave',
    leaveType: 'personal',
    startDate: '2026-12-21',
    endDate: '2026-12-24',
    daysCount: 4.0,
    reason: 'Nghỉ việc riêng tổ chức lễ cưới tại gia đình',
    status: 'pending',
    currentStep: 3,
    steps: [
      { role: 'manager', approverCode: 'MGR-0301', status: 'approved', comment: 'Đã sắp xếp người hỗ trợ công việc', acted: true },
      { role: 'hr', approverCode: 'HR-0089', status: 'approved', comment: 'Hồ sơ hợp lệ, kính trình Giám đốc phê duyệt cấp 3', acted: true },
      { role: 'admin', status: 'pending' },
    ],
    history: [
      { actorCode: 'EMP-1102', actorRole: 'employee', action: 'submitted', comment: 'Xin nghỉ việc riêng 4 ngày' },
      { actorCode: 'MGR-0301', actorRole: 'manager', action: 'approved', stepOrder: 1, comment: 'Đã sắp xếp người hỗ trợ công việc' },
      { actorCode: 'HR-0089', actorRole: 'hr', action: 'approved', stepOrder: 2, comment: 'Hồ sơ hợp lệ, kính trình Giám đốc phê duyệt cấp 3' },
    ],
  });

  // Seed initial notifications
  const notifs = [
    {
      userCode: 'EMP-1042',
      type: 'leave',
      title: 'Đơn nghỉ phép #LP-2026-003 đã được duyệt hoàn tất',
      message: 'HR Lê Hoàng Phúc đã phê duyệt cấp cuối cho đơn nghỉ 2 ngày của bạn.',
      reqId: req3Id,
      isRead: 0,
    },
    {
      userCode: 'MGR-0215',
      type: 'approval',
      title: 'Đơn nghỉ phép #LP-2026-001 chờ phê duyệt',
      message: 'Nguyễn Văn An vừa nộp đơn xin nghỉ phép năm (24/12 - 25/12/2026).',
      reqId: req1Id,
      isRead: 0,
    },
    {
      userCode: 'MGR-0215',
      type: 'overtime',
      title: 'Đơn tăng ca #OT-2026-002 chờ phê duyệt',
      message: 'Đặng Thảo Vy đăng ký tăng ca 3.0 giờ ngày 16/12/2026.',
      reqId: req5Id,
      isRead: 0,
    },
    {
      userCode: 'HR-0089',
      type: 'approval',
      title: 'Đơn #LP-2026-004 đã qua Cấp 1, chờ HR thẩm định',
      message: 'Lê Văn Bình xin nghỉ phép 5 ngày (đã được Trưởng phòng Trần Thị Mai duyệt).',
      reqId: req6Id,
      isRead: 0,
    },
    {
      userCode: 'ADM-0001',
      type: 'approval',
      title: 'Đơn #LP-2026-005 chờ Giám đốc phê duyệt Cấp 3',
      message: 'Trịnh Quốc Bảo xin nghỉ 4 ngày việc riêng, đã được Trưởng phòng & HR thông qua.',
      reqId: req7Id,
      isRead: 0,
    },
  ];

  for (const n of notifs) {
    await pool
      .request()
      .input('user_id', sql.Int, userIds[n.userCode])
      .input('type', sql.NVarChar(20), n.type)
      .input('title', sql.NVarChar(200), n.title)
      .input('message', sql.NVarChar(500), n.message)
      .input('related_request_id', sql.Int, n.reqId)
      .input('is_read', sql.Bit, n.isRead)
      .query(`
        INSERT INTO dbo.Notifications (user_id, type, title, message, related_request_id, is_read)
        VALUES (@user_id, @type, @title, @message, @related_request_id, @is_read);
      `);
  }

  await pool.close();
  console.log('Database setup and seeding completed successfully!');
}

main().catch((err) => {
  console.error('Database setup failed:', err);
  process.exit(1);
});
