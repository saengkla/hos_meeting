const db = require('../config/db');

// GET /api/meetings/:meetingId/minutes
exports.getByMeeting = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT mm.*, u.full_name AS created_by_name, ap.full_name AS approved_by_name
       FROM meeting_minutes mm
       JOIN users u ON u.id = mm.created_by
       LEFT JOIN users ap ON ap.id = mm.approved_by
       WHERE mm.meeting_id = ?`,
      [req.params.meetingId]
    );
    const data = rows.length ? rows[0] : null;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/meetings/:meetingId/minutes
exports.create = async (req, res) => {
  const { content } = req.body;
  try {
    const [[existing]] = await db.query(
      'SELECT id FROM meeting_minutes WHERE meeting_id = ?', [req.params.meetingId]
    );
    if (existing) {
      return res.status(409).json({ success: false, message: 'มีรายงานการประชุมแล้ว กรุณาแก้ไขแทน' });
    }
    const [result] = await db.query(
      'INSERT INTO meeting_minutes (meeting_id, content, created_by) VALUES (?, ?, ?)',
      [req.params.meetingId, content || '', req.user.id]
    );
    res.status(201).json({ success: true, message: 'สร้างรายงานสำเร็จ', data: { id: result.insertId } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/meetings/:meetingId/minutes
exports.update = async (req, res) => {
  const { content, status } = req.body;
  try {
    await db.query(
      'UPDATE meeting_minutes SET content=?, status=? WHERE meeting_id=?',
      [content, status || 'draft', req.params.meetingId]
    );
    res.json({ success: true, message: 'บันทึกรายงานสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/meetings/:meetingId/minutes/approve — admin/secretary
exports.approve = async (req, res) => {
  try {
    await db.query(
      `UPDATE meeting_minutes SET status='approved', approved_by=?, approved_at=NOW()
       WHERE meeting_id=?`,
      [req.user.id, req.params.meetingId]
    );
    res.json({ success: true, message: 'อนุมัติรายงานสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
