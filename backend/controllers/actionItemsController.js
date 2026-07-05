const db = require('../config/db');

// GET /api/action-items — ทุก role เห็นทั้งหมด
exports.getAll = async (req, res) => {
  try {
    const { meeting_id, status, assigned_to } = req.query;
    const where = [];
    const params = [];

    if (meeting_id)  { where.push('ai.meeting_id = ?');  params.push(meeting_id); }
    if (status)      { where.push('ai.status = ?');      params.push(status); }
    if (assigned_to) { where.push('ai.assigned_to = ?'); params.push(assigned_to); }

    const whereSQL = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [rows] = await db.query(
      `SELECT ai.*,
              m.title      AS meeting_title,
              ag.title     AS agenda_title,
              u.full_name  AS assigned_to_name,
              cr.full_name AS created_by_name
       FROM action_items ai
       JOIN meetings m      ON m.id  = ai.meeting_id
       LEFT JOIN agendas ag ON ag.id = ai.agenda_id
       LEFT JOIN users u    ON u.id  = ai.assigned_to
       LEFT JOIN users cr   ON cr.id = ai.created_by
       ${whereSQL}
       ORDER BY ai.due_date ASC, ai.priority DESC`,
      params
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/meetings/:meetingId/action-items
exports.getByMeeting = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT ai.*,
              ag.title     AS agenda_title,
              u.full_name  AS assigned_to_name,
              cr.full_name AS created_by_name
       FROM action_items ai
       LEFT JOIN agendas ag ON ag.id = ai.agenda_id
       LEFT JOIN users u    ON u.id  = ai.assigned_to
       LEFT JOIN users cr   ON cr.id = ai.created_by
       WHERE ai.meeting_id = ?
       ORDER BY ai.due_date ASC`,
      [req.params.meetingId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/meetings/:meetingId/action-items
exports.create = async (req, res) => {
  const { description, assigned_to, due_date, priority, agenda_id } = req.body;
  if (!description) return res.status(400).json({ success: false, message: 'กรุณาระบุรายละเอียด' });
  try {
    const [result] = await db.query(
      `INSERT INTO action_items
         (meeting_id, agenda_id, description, assigned_to, due_date, priority, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.params.meetingId, agenda_id || null, description,
       assigned_to || null, due_date || null, priority || 'medium', req.user.id]
    );
    res.status(201).json({ success: true, message: 'เพิ่มสำเร็จ', data: { id: result.insertId } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/action-items/:id
exports.update = async (req, res) => {
  const { description, assigned_to, due_date, priority, status, agenda_id } = req.body;
  try {
    await db.query(
      `UPDATE action_items
       SET description=?, assigned_to=?, due_date=?, priority=?, status=?, agenda_id=?
       WHERE id=?`,
      [description, assigned_to || null, due_date || null,
       priority || 'medium', status || 'open', agenda_id || null, req.params.id]
    );
    res.json({ success: true, message: 'อัปเดตสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/action-items/:id/status
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!['open','in_progress','done','cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'สถานะไม่ถูกต้อง' });
  }
  try {
    await db.query('UPDATE action_items SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ success: true, message: 'อัปเดตสถานะสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/action-items/:id
exports.remove = async (req, res) => {
  try {
    await db.query('DELETE FROM action_items WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'ลบสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
