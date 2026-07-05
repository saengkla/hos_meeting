const bcrypt = require('bcryptjs');
const db = require('../config/db');

// GET /api/users — admin only
exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, employee_id, full_name, email, role, department, phone, is_active, created_at
       FROM users ORDER BY full_name ASC`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/:id
exports.getById = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, employee_id, full_name, email, role, department, phone, is_active, created_at FROM users WHERE id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'ไม่พบผู้ใช้งาน' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/users — admin only
exports.create = async (req, res) => {
  const { employee_id, full_name, email, password, role, department, phone } = req.body;
  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email=? OR employee_id=?', [email, employee_id]);
    if (existing.length) return res.status(409).json({ success: false, message: 'อีเมลหรือรหัสพนักงานซ้ำ' });

    const hashed = await bcrypt.hash(password, 12);
    const [result] = await db.query(
      'INSERT INTO users (employee_id, full_name, email, password, role, department, phone) VALUES (?,?,?,?,?,?,?)',
      [employee_id, full_name, email, hashed, role || 'user', department, phone]
    );
    res.status(201).json({ success: true, data: { id: result.insertId } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/:id — admin only
exports.update = async (req, res) => {
  const { full_name, email, role, department, phone, is_active } = req.body;
  try {
    await db.query(
      'UPDATE users SET full_name=?, email=?, role=?, department=?, phone=?, is_active=? WHERE id=?',
      [full_name, email, role, department, phone, is_active !== undefined ? is_active : 1, req.params.id]
    );
    res.json({ success: true, message: 'อัปเดตผู้ใช้งานสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/users/:id — admin only (soft delete)
exports.remove = async (req, res) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ success: false, message: 'ไม่สามารถลบบัญชีตัวเองได้' });
    }
    await db.query('UPDATE users SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'ระงับผู้ใช้งานสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/list — dropdown สำหรับ meeting form (admin + secretary)
exports.getList = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, employee_id, full_name, department, role FROM users WHERE is_active = 1 ORDER BY full_name ASC'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/:id/reset-password — admin only
exports.resetPassword = async (req, res) => {
  const { new_password } = req.body;
  if (!new_password || new_password.length < 6) {
    return res.status(400).json({ success: false, message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' });
  }
  try {
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash(new_password, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.params.id]);
    res.json({ success: true, message: 'รีเซ็ตรหัสผ่านสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
