const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const ctrl = require('../controllers/actionItemsController');

router.use(auth);

router.get   ('/',            ctrl.getAll);
router.put   ('/:id',         role('admin','secretary'), ctrl.update);
router.patch ('/:id/status',  ctrl.updateStatus);
router.delete('/:id',         role('admin','secretary'), ctrl.remove);

module.exports = router;
