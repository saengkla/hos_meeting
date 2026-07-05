const { validationResult } = require('express-validator');
const db = require('../config/db');

// GET /api/meetings — ทุก role เห็นทั้งหมด
exports.getAll = async (req, res) => {
  try {
    const { status, from, to } = req.query;
    const whereClauses = [];
    const params = [];

    if (status) { whereClauses.push('m.status = ?');        params.push(status); }
    if (from)   { whereClauses.push('m.meeting_date >= ?'); params.push(from); }
    if (to)     { whereClauses.push('m.meeting_date <= ?'); params.push(to); }

    const where = whereClauses.length ? 'WHERE ' + whereClauses.join(' AND ') : '';

    const [rows] = await db.query(
      `SELECT m.*,
              u.full_name  AS created_by_name,
              ch.full_name AS chairman_name,
              (SELECT COUNT(*) FROM participants p WHERE p.meeting_id = m.id) AS participant_count,
              (SELECT COUNT(*) FROM agendas a     WHERE a.meeting_id  = m.id) AS agenda_count
       FROM meetings m
       JOIN users u ON u.id = m.created_by
       LEFT JOIN users ch ON ch.id = m.chairman_id
       ${where}
       ORDER BY m.meeting_date DESC`,
      params
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/meetings/:id
exports.getById = async (req, res) => {
  try {
    const [[meeting]] = await db.query(
      `SELECT m.*,
              u.full_name   AS created_by_name,
              ch.full_name  AS chairman_name,
              ch.department AS chairman_dept,
              sec.full_name AS secretary_name
       FROM meetings m
       JOIN users u ON u.id = m.created_by
       LEFT JOIN users ch  ON ch.id  = m.chairman_id
       LEFT JOIN users sec ON sec.id = m.secretary_id
       WHERE m.id = ?`,
      [req.params.id]
    );
    if (!meeting) return res.status(404).json({ success: false, message: 'ไม่พบการประชุม' });

    const [participants] = await db.query(
      `SELECT p.*, u.full_name, u.department, u.email, u.phone
       FROM participants p JOIN users u ON u.id = p.user_id
       WHERE p.meeting_id = ?`,
      [req.params.id]
    );

    res.json({ success: true, data: { ...meeting, participants } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/meetings
exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const {
    title, description, meeting_date, location, meeting_type, status,
    chairman_id, secretary_id, pre_agenda_1, pre_agenda_2, pre_agenda_3
  } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO meetings
         (title, description, meeting_date, location, meeting_type, status,
          chairman_id, secretary_id, pre_agenda_1, pre_agenda_2, pre_agenda_3, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description || null, meeting_date, location || null,
       meeting_type || 'regular', status || 'draft',
       chairman_id || null, secretary_id || null,
       pre_agenda_1 || null, pre_agenda_2 || null, pre_agenda_3 || null,
       req.user.id]
    );
    await db.query(
      'INSERT IGNORE INTO participants (meeting_id, user_id, role, status) VALUES (?, ?, ?, ?)',
      [result.insertId, req.user.id, 'attendee', 'accepted']
    );
    res.status(201).json({ success: true, message: 'สร้างการประชุมสำเร็จ', data: { id: result.insertId } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/meetings/:id
exports.update = async (req, res) => {
  const {
    title, description, meeting_date, location, meeting_type, status,
    chairman_id, secretary_id, pre_agenda_1, pre_agenda_2, pre_agenda_3
  } = req.body;
  try {
    const [[existing]] = await db.query('SELECT id FROM meetings WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ success: false, message: 'ไม่พบการประชุม' });

    await db.query(
      `UPDATE meetings
       SET title=?, description=?, meeting_date=?, location=?,
           meeting_type=?, status=?, chairman_id=?, secretary_id=?,
           pre_agenda_1=?, pre_agenda_2=?, pre_agenda_3=?
       WHERE id=?`,
      [title, description || null, meeting_date, location || null,
       meeting_type, status, chairman_id || null, secretary_id || null,
       pre_agenda_1 || null, pre_agenda_2 || null, pre_agenda_3 || null,
       req.params.id]
    );
    res.json({ success: true, message: 'อัปเดตการประชุมสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/meetings/:id
exports.remove = async (req, res) => {
  try {
    await db.query('DELETE FROM meetings WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'ลบการประชุมสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
