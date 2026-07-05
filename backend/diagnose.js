/**
 * diagnose.js — ตรวจสอบและแก้ไขปัญหา login อัตโนมัติ
 * วิธีใช้: node diagnose.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql  = require('mysql2/promise');
const fs     = require('fs');
const path   = require('path');

const GREEN  = '\x1b[32m';
const RED    = '\x1b[31m';
const YELLOW = '\x1b[33m';
const RESET  = '\x1b[0m';

const ok   = (msg) => console.log(GREEN  + '✅  ' + msg + RESET);
const fail = (msg) => console.log(RED    + '❌  ' + msg + RESET);
const warn = (msg) => console.log(YELLOW + '⚠️   ' + msg + RESET);

async function run() {
  console.log('\n🏥  Hospital Meeting — Diagnostic Tool');
  console.log('─'.repeat(45));

  // ── 1. ตรวจ .env ─────────────────────────────────────────
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    fail('.env ไม่พบ — กำลังสร้างจาก .env.example...');
    fs.copyFileSync(path.join(__dirname, '.env.example'), envPath);
    warn('สร้าง .env แล้ว กรุณาแก้ DB_PASSWORD แล้วรัน node diagnose.js ใหม่');
    return;
  }
  ok('.env พบแล้ว');

  // ── 2. ตรวจ env values ───────────────────────────────────
  const required = ['DB_HOST','DB_USER','DB_NAME','JWT_SECRET'];
  let envOk = true;
  for (const k of required) {
    if (!process.env[k]) { fail(`${k} ไม่ได้ตั้งค่าใน .env`); envOk = false; }
  }
  if (!envOk) return;
  ok(`DB: ${process.env.DB_USER}@${process.env.DB_HOST}/${process.env.DB_NAME}`);

  if ((process.env.JWT_SECRET || '').length < 20) {
    fail('JWT_SECRET สั้นเกินไป ต้องมีอย่างน้อย 20 ตัวอักษร');
    return;
  }
  ok(`JWT_SECRET: ${process.env.JWT_SECRET.length} chars ✓`);

  // ── 3. ทดสอบ DB connection ───────────────────────────────
  let conn;
  try {
    conn = await mysql.createConnection({
      host:     process.env.DB_HOST,
      port:     parseInt(process.env.DB_PORT || '3306'),
      user:     process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
    });
    ok('MySQL เชื่อมต่อสำเร็จ');
  } catch (err) {
    fail('MySQL เชื่อมต่อล้มเหลว: ' + err.message);
    console.log(YELLOW + '\n👉  วิธีแก้:\n   1. ตรวจสอบว่า XAMPP MySQL กำลังรันอยู่\n   2. แก้ DB_PASSWORD ใน .env\n   3. รัน node diagnose.js ใหม่' + RESET);
    return;
  }

  // ── 4. ตรวจตาราง users ──────────────────────────────────
  try {
    const [tables] = await conn.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema=? AND table_name='users'",
      [process.env.DB_NAME]
    );
    if (!tables.length) {
      fail('ตาราง users ไม่พบ — ยังไม่ได้รัน schema.sql');
      console.log(YELLOW + '\n👉  วิธีแก้: เปิด phpMyAdmin → Import → เลือกไฟล์ backend/schema.sql' + RESET);
      await conn.end();
      return;
    }
    ok('ตาราง users พบแล้ว');
  } catch (err) {
    fail('ตรวจตารางล้มเหลว: ' + err.message);
    await conn.end();
    return;
  }

  // ── 5. ตรวจ admin user ──────────────────────────────────
  const [users] = await conn.query('SELECT * FROM users WHERE employee_id = ?', ['ADMIN001']);

  if (!users.length) {
    warn('ไม่พบ ADMIN001 — กำลังสร้างใหม่...');
    const hash = await bcrypt.hash('Admin@1234', 10);
    await conn.query(
      `INSERT INTO users (employee_id, full_name, email, password, role, department, is_active)
       VALUES ('ADMIN001','ผู้ดูแลระบบ','admin@sirindhorn.go.th',?,'admin','ฝ่ายสารสนเทศ',1)
       ON DUPLICATE KEY UPDATE password=?, is_active=1`,
      [hash, hash]
    );
    ok('สร้าง ADMIN001 สำเร็จ — รหัสผ่าน: Admin@1234');
  } else {
    const u = users[0];
    ok(`พบ ADMIN001: ${u.full_name} (role=${u.role}, active=${u.is_active})`);

    // ── 6. ทดสอบ password match ─────────────────────────
    const match = await bcrypt.compare('Admin@1234', u.password);
    if (!match) {
      warn('รหัสผ่าน hash ไม่ตรง — กำลังรีเซ็ตรหัสผ่าน...');
      const newHash = await bcrypt.hash('Admin@1234', 10);
      await conn.query('UPDATE users SET password=? WHERE employee_id=?', [newHash, 'ADMIN001']);
      ok('รีเซ็ตรหัสผ่าน ADMIN001 เป็น Admin@1234 สำเร็จ');
    } else {
      ok('รหัสผ่าน Admin@1234 ถูกต้อง ✓');
    }

    // ตรวจ is_active
    if (!u.is_active) {
      warn('บัญชีถูกระงับ — กำลังเปิดใช้งาน...');
      await conn.query('UPDATE users SET is_active=1 WHERE employee_id=?', ['ADMIN001']);
      ok('เปิดใช้งานบัญชีแล้ว');
    }
  }

  await conn.end();

  // ── 7. สรุป ──────────────────────────────────────────────
  console.log('\n' + '─'.repeat(45));
  console.log(GREEN + '🎉  ทุกอย่างพร้อมแล้ว!' + RESET);
  console.log('\n   Login ได้ที่: http://localhost:3000');
  console.log('   รหัส:  ADMIN001');
  console.log('   Password: Admin@1234\n');
}

run().catch(err => {
  fail('Unexpected error: ' + err.message);
  process.exit(1);
});
