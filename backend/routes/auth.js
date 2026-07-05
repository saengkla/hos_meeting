const router = require('express').Router();
const auth   = require('../middleware/auth');
const ctrl   = require('../controllers/authController');
const { registerRules, loginRules } = require('../validators');

// ── Public ──────────────────────────────────────────────────
router.post('/register',        registerRules, ctrl.register);
router.post('/login',           loginRules,    ctrl.login);

// ── Protected ────────────────────────────────────────────────
router.get ('/profile',         auth, ctrl.getProfile);
router.put ('/profile',         auth, ctrl.updateProfile);
router.put ('/change-password', auth, ctrl.changePassword);

// ── Avatar upload — โหลด multer แบบ lazy (ถ้าไม่มี multer ก็ไม่ crash) ──
router.post('/avatar', auth, (req, res, next) => {
  try {
    const uploadAvatar = require('../middleware/uploadAvatar');
    uploadAvatar.single('avatar')(req, res, next);
  } catch (err) {
    res.status(500).json({ success: false, message: 'ระบบอัปโหลดไม่พร้อม: ' + err.message });
  }
}, ctrl.uploadAvatar);

module.exports = router;