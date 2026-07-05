const pdfCtrl  = require('../controllers/meetingPdfController');
const router    = require('express').Router();
const auth      = require('../middleware/auth');
const role      = require('../middleware/role');
const meetCtrl  = require('../controllers/meetingsController');
const agCtrl    = require('../controllers/agendasController');
const partCtrl  = require('../controllers/participantsController');
const minCtrl   = require('../controllers/minutesController');
const actCtrl   = require('../controllers/actionItemsController');
const { meetingRules } = require('../validators');

router.use(auth);
router.get('/:id/pdf-data', pdfCtrl.getPdfData);

// Meetings — อ่าน: ทุก role | สร้าง/แก้ไข/ลบ: admin/secretary
router.get   ('/',    meetCtrl.getAll);
router.get   ('/:id', meetCtrl.getById);
router.post  ('/',    role('admin','secretary'), meetingRules, meetCtrl.create);
router.put   ('/:id', role('admin','secretary'), meetCtrl.update);
router.delete('/:id', role('admin'),             meetCtrl.remove);

// Agendas nested — อ่าน: ทุก role | สร้าง: admin/secretary
router.get ('/:meetingId/agendas', agCtrl.getByMeeting);
router.post('/:meetingId/agendas', role('admin','secretary'), agCtrl.create);

// Participants
router.get   ('/:meetingId/participants',         partCtrl.getByMeeting);
router.post  ('/:meetingId/participants',         role('admin','secretary'), partCtrl.invite);
router.patch ('/:meetingId/participants/respond', partCtrl.respond);
router.delete('/:meetingId/participants/:userId', role('admin','secretary'), partCtrl.remove);

// Minutes
router.get  ('/:meetingId/minutes',         minCtrl.getByMeeting);
router.post ('/:meetingId/minutes',         role('admin','secretary'), minCtrl.create);
router.put  ('/:meetingId/minutes',         role('admin','secretary'), minCtrl.update);
router.patch('/:meetingId/minutes/approve', role('admin','secretary'), minCtrl.approve);

// Action Items
router.get ('/:meetingId/action-items', actCtrl.getByMeeting);
router.post('/:meetingId/action-items', role('admin','secretary'), actCtrl.create);

module.exports = router;
