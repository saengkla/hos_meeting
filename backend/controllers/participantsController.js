const db = require('../config/db');

// GET /api/meetings/:meetingId/participants
exports.getByMeeting = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, u.full_name, u.department, u.email, u.phone, u.role AS user_role
       FROM participants p JOIN users u ON u.id = p.user_id
       WHERE p.meeting_id = ? ORDER BY u.full_name`,
      [req.params.meetingId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/meetings/:meetingId/participants  — invite user(s)
exports.invite = async (req, res) => {
  const { user_ids, role } = req.body; // user_ids: number[]
  if (!user_ids || !Array.isArray(user_ids) || !user_ids.length) {
    return res.status(400).json({ success: false, message: 'กรุณาระบุ user_ids' });
  }

  try {
    const values = user_ids.map(uid => [req.params.meetingId, uid, role || 'attendee', 'pending']);
    await db.query(
      'INSERT IGNORE INTO participants (meeting_id, user_id, role, status) VALUES ?',
      [values]
    );
    res.status(201).json({ success: true, message: `เชิญผู้เข้าร่วม ${user_ids.length} คนสำเร็จ` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/meetings/:meetingId/participants/respond
exports.respond = async (req, res) => {
  const { status } = req.body; // accepted | declined
  if (!['accepted', 'declined'].includes(status)) {
    return res.status(400).json({ success: false, message: 'status ต้องเป็น accepted หรือ declined' });
  }
  try {
    const [result] = await db.query(
      `UPDATE participants SET status=?, responded_at=NOW()
       WHERE meeting_id=? AND user_id=?`,
      [status, req.params.meetingId, req.user.id]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'ไม่พบการเชิญประชุมนี้' });
    }
    res.json({ success: true, message: `ตอบรับเรียบร้อย: ${status}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/meetings/:meetingId/participants/:userId
exports.remove = async (req, res) => {
  try {
    await db.query(
      'DELETE FROM participants WHERE meeting_id=? AND user_id=?',
      [req.params.meetingId, req.params.userId]
    );
    res.json({ success: true, message: 'ลบผู้เข้าร่วมสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
