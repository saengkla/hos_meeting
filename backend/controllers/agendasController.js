const db = require('../config/db');

// GET /api/meetings/:meetingId/agendas — admin/secretary เท่านั้น
exports.getByMeeting = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.*,
              u.full_name  AS presenter_name,
              sb.full_name AS summary_by_name,
              (SELECT COUNT(*) FROM documents d WHERE d.agenda_id = a.id) AS doc_count
       FROM agendas a
       LEFT JOIN users u  ON u.id  = a.presenter_id
       LEFT JOIN users sb ON sb.id = a.summary_by
       WHERE a.meeting_id = ?
       ORDER BY a.order_no`,
      [req.params.meetingId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/agendas/:id
exports.getById = async (req, res) => {
  try {
    const [[agenda]] = await db.query(
      `SELECT a.*, u.full_name AS presenter_name, sb.full_name AS summary_by_name
       FROM agendas a
       LEFT JOIN users u  ON u.id  = a.presenter_id
       LEFT JOIN users sb ON sb.id = a.summary_by
       WHERE a.id = ?`,
      [req.params.id]
    );
    if (!agenda) return res.status(404).json({ success: false, message: 'ไม่พบวาระ' });

    const [documents] = await db.query(
      `SELECT d.*, u.full_name AS uploader_name
       FROM documents d LEFT JOIN users u ON u.id = d.uploaded_by
       WHERE d.agenda_id = ? ORDER BY d.created_at ASC`,
      [req.params.id]
    );
    res.json({ success: true, data: { ...agenda, documents } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/meetings/:meetingId/agendas
exports.create = async (req, res) => {
  const { title, description, duration_min, presenter_id, order_no } = req.body;
  if (!title) return res.status(400).json({ success: false, message: 'กรุณาระบุชื่อวาระ' });
  try {
    let finalOrder = order_no;
    if (!finalOrder) {
      const [[max]] = await db.query(
        'SELECT COALESCE(MAX(order_no),0)+1 AS next_order FROM agendas WHERE meeting_id=?',
        [req.params.meetingId]
      );
      finalOrder = max.next_order;
    }
    const [result] = await db.query(
      `INSERT INTO agendas (meeting_id, order_no, title, description, duration_min, presenter_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.params.meetingId, finalOrder, title,
       description || null, duration_min || null, presenter_id || null]
    );
    res.status(201).json({ success: true, message: 'เพิ่มวาระสำเร็จ', data: { id: result.insertId } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/agendas/:id
exports.update = async (req, res) => {
  const { title, description, duration_min, presenter_id, order_no, status } = req.body;
  try {
    await db.query(
      `UPDATE agendas SET title=?, description=?, duration_min=?,
       presenter_id=?, order_no=?, status=? WHERE id=?`,
      [title, description || null, duration_min || null,
       presenter_id || null, order_no || 1, status || 'pending', req.params.id]
    );
    res.json({ success: true, message: 'อัปเดตวาระสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/agendas/:id/summary — บันทึกสรุปวาระ
exports.saveSummary = async (req, res) => {
  const { summary, resolution, status } = req.body;
  try {
    await db.query(
      `UPDATE agendas SET summary=?, resolution=?, summary_by=?, summary_at=NOW(),
       status=COALESCE(NULLIF(?,''),status) WHERE id=?`,
      [summary || null, resolution || null, req.user.id, status || '', req.params.id]
    );
    res.json({ success: true, message: 'บันทึกสรุปวาระสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/agendas/:id
exports.remove = async (req, res) => {
  try {
    await db.query('DELETE FROM agendas WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'ลบวาระสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
