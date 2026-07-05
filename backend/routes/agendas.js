const router  = require('express').Router();
const auth    = require('../middleware/auth');
const role    = require('../middleware/role');
const ctrl    = require('../controllers/agendasController');
const docCtrl = require('../controllers/documentsController');
const upload  = require('../middleware/upload');

router.use(auth);

// อ่าน — ทุก role เข้าถึงได้
router.get('/:id',                   ctrl.getById);
router.get('/:agendaId/documents',   docCtrl.getByAgenda);

// แก้ไข/ลบ — admin/secretary เท่านั้น
router.put   ('/:id',                role('admin','secretary'), ctrl.update);
router.patch ('/:id/summary',        role('admin','secretary'), ctrl.saveSummary);
router.delete('/:id',                role('admin','secretary'), ctrl.remove);

// อัปโหลด/ลบไฟล์ — admin/secretary เท่านั้น
router.post  ('/:agendaId/documents/file',   role('admin','secretary'), upload.single('file'), docCtrl.uploadFile);
router.post  ('/:agendaId/documents/link',   role('admin','secretary'), docCtrl.addLink);
router.delete('/:agendaId/documents/:docId', role('admin','secretary'), (req, res, next) => {
  req.params.id = req.params.docId; next();
}, docCtrl.remove);

module.exports = router;
