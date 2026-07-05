const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const path   = require('path');
const fs     = require('fs');
const { validationResult } = require('express-validator');
const db = require('../config/db');

const generateToken = (user) => jwt.sign(
  { id: user.id, employee_id: user.employee_id, email: user.email, role: user.role, full_name: user.full_name },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRE || '7d' }
);

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  const { employee_id, full_name, email, password, department, phone, role } = req.body;
  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email=? OR employee_id=?', [email, employee_id]);
    if (existing.length) return res.status(409).json({ success: false, message: 'อีเมลหรือรหัสพนักงานนี้มีในระบบแล้ว' });
    const hashed  = await bcrypt.hash(password, 12);
    const safeRole = ['admin','secretary','user'].includes(role) ? role : 'user';
    const [result] = await db.query(
      'INSERT INTO users (employee_id, full_name, email, password, role, department, phone) VALUES (?,?,?,?,?,?,?)',
      [employee_id, full_name, email, hashed, safeRole, department||null, phone||null]
    );
    res.status(201).json({ success: true, message: 'ลงทะเบียนสำเร็จ', data: { id: result.insertId } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  const { login, password } = req.body;
  try {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE (email=? OR employee_id=?) AND is_active=1', [login, login]
    );
    if (!rows.length) return res.status(401).json({ success: false, message: 'ไม่พบบัญชีผู้ใช้' });
    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'รหัสผ่านไม่ถูกต้อง' });
    const token = generateToken(user);
    const { password: _, ...userSafe } = user;
    res.json({ success: true, message: 'เข้าสู่ระบบสำเร็จ', data: { token, user: userSafe } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id,employee_id,full_name,email,role,department,phone,avatar_url,created_at FROM users WHERE id=?',
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'ไม่พบผู้ใช้งาน' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateProfile = async (req, res) => {
  const { full_name, department, phone } = req.body;
  try {
    await db.query('UPDATE users SET full_name=?,department=?,phone=? WHERE id=?',
      [full_name, department||null, phone||null, req.user.id]);
    const [rows] = await db.query(
      'SELECT id,employee_id,full_name,email,role,department,phone,avatar_url FROM users WHERE id=?',
      [req.user.id]
    );
    res.json({ success: true, message: 'อัปเดตข้อมูลสำเร็จ', data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.uploadAvatar = async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'กรุณาเลือกรูปภาพ' });
  try {
    const [rows] = await db.query('SELECT avatar_url FROM users WHERE id=?', [req.user.id]);
    if (rows[0]?.avatar_url) {
      const oldFile = path.join(__dirname, '..', 'uploads', path.basename(rows[0].avatar_url));
      if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
    }
    const avatarUrl = `/uploads/${req.file.filename}`;
    await db.query('UPDATE users SET avatar_url=? WHERE id=?', [avatarUrl, req.user.id]);
    res.json({ success: true, message: 'อัปโหลดรูปสำเร็จ', data: { avatar_url: avatarUrl } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.changePassword = async (req, res) => {
  const { current_password, new_password } = req.body;
  try {
    const [rows] = await db.query('SELECT password FROM users WHERE id=?', [req.user.id]);
    const isMatch = await bcrypt.compare(current_password, rows[0].password);
    if (!isMatch) return res.status(400).json({ success: false, message: 'รหัสผ่านเดิมไม่ถูกต้อง' });
    const hashed = await bcrypt.hash(new_password, 12);
    await db.query('UPDATE users SET password=? WHERE id=?', [hashed, req.user.id]);
    res.json({ success: true, message: 'เปลี่ยนรหัสผ่านสำเร็จ' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
