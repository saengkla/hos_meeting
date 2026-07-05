const router = require('express').Router();
const auth   = require('../middleware/auth');
const role   = require('../middleware/role');
const ctrl   = require('../controllers/userController');

router.use(auth);

// dropdown สำหรับ form (admin + secretary)
router.get('/list', role('admin','secretary'), ctrl.getList);

// CRUD + reset — admin only
router.get   ('/',                    role('admin'), ctrl.getAll);
router.get   ('/:id',                 role('admin'), ctrl.getById);
router.post  ('/',                    role('admin'), ctrl.create);
router.put   ('/:id',                 role('admin'), ctrl.update);
router.delete('/:id',                 role('admin'), ctrl.remove);
router.put   ('/:id/reset-password',  role('admin'), ctrl.resetPassword);

module.exports = router;
