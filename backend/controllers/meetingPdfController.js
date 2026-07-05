const db = require('../config/db');
exports.getPdfData = async (req, res) => {
  try {
    const [[meeting]] = await db.query(
      `SELECT m.*, u.full_name AS created_by_name, ch.full_name AS chairman_name,
              sec.full_name AS secretary_name
       FROM meetings m
       JOIN users u ON u.id = m.created_by
       LEFT JOIN users ch  ON ch.id  = m.chairman_id
       LEFT JOIN users sec ON sec.id = m.secretary_id
       WHERE m.id = ?`, [req.params.id]
    );
    if (!meeting) return res.status(404).json({ success: false, message: 'ไม่พบการประชุม' });

    const [agendas] = await db.query(
      `SELECT a.*, u.full_name AS presenter_name, sb.full_name AS summary_by_name
       FROM agendas a
       LEFT JOIN users u  ON u.id  = a.presenter_id
       LEFT JOIN users sb ON sb.id = a.summary_by
       WHERE a.meeting_id = ? ORDER BY a.order_no`, [req.params.id]
    );

    const [participants] = await db.query(
      `SELECT p.*, u.full_name, u.department FROM participants p
       JOIN users u ON u.id = p.user_id
       WHERE p.meeting_id = ? AND p.status IN ('accepted','attended')
       ORDER BY u.full_name`, [req.params.id]
    );

    const [actionItems] = await db.query(
      `SELECT ai.*, u.full_name AS assigned_to_name, ag.title AS agenda_title
       FROM action_items ai
       LEFT JOIN users u    ON u.id  = ai.assigned_to
       LEFT JOIN agendas ag ON ag.id = ai.agenda_id
       WHERE ai.meeting_id = ? ORDER BY ai.due_date`, [req.params.id]
    );

    const agIds = agendas.map(a => a.id);
    let documents = [];
    if (agIds.length) {
      [documents] = await db.query(
        'SELECT * FROM documents WHERE agenda_id IN (?) ORDER BY agenda_id,created_at', [agIds]
      );
    }
    const agendasWithDocs = agendas.map(ag => ({
      ...ag, documents: documents.filter(d => d.agenda_id === ag.id)
    }));

    res.json({ success: true, data: { meeting, agendas: agendasWithDocs, participants, actionItems } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
