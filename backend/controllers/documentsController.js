const path = require('path');
const fs   = require('fs');
const db   = require('../config/db');

exports.getByAgenda = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT d.*, u.full_name AS uploader_name
       FROM documents d LEFT JOIN users u ON u.id = d.uploaded_by
       WHERE d.agenda_id = ? ORDER BY d.created_at ASC`,
      [req.params.agendaId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.uploadFile = async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'กรุณาเลือกไฟล์' });
  try {
    const [result] = await db.query(
      `INSERT INTO documents
         (agenda_id, doc_type, filename, original_name, mime_type, file_size, file_path, uploaded_by)
       VALUES (?, 'file', ?, ?, ?, ?, ?, ?)`,
      [req.params.agendaId, req.file.filename, req.file.originalname,
       req.file.mimetype, req.file.size, `/uploads/${req.file.filename}`, req.user.id]
    );
    res.status(201).json({
      success: true, message: 'อัปโหลดไฟล์สำเร็จ',
      data: {
        id: result.insertId, doc_type: 'file',
        filename: req.file.filename, original_name: req.file.originalname,
        file_path: `/uploads/${req.file.filename}`,
        file_size: req.file.size, mime_type: req.file.mimetype
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addLink = async (req, res) => {
  const { link_url, link_name } = req.body;
  if (!link_url) return res.status(400).json({ success: false, message: 'กรุณาระบุ URL' });
  try {
    const [result] = await db.query(
      `INSERT INTO documents
         (agenda_id, doc_type, filename, original_name, mime_type, file_size, file_path, link_url, link_name, uploaded_by)
       VALUES (?, 'link', '', ?, 'text/uri-list', 0, '', ?, ?, ?)`,
      [req.params.agendaId, link_name || link_url, link_url, link_name || link_url, req.user.id]
    );
    res.status(201).json({
      success: true, message: 'เพิ่มลิงก์สำเร็จ',
      data: { id: result.insertId, doc_type: 'link', link_url, link_name: link_name || link_url }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const [[doc]] = await db.query('SELECT * FROM documents WHERE id = ?', [req.params.id]);
    if (!doc) return res.status(404).json({ success: false, message: 'ไม่พบไฟล์' });
    if (doc.doc_type === 'file' && doc.filename) {
      const fp = path.join(__dirname, '..', 'uploads', doc.filename);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
    await db.query('DELETE FROM documents WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'ลบสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
