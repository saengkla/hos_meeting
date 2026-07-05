/**
 * Role middleware — ใช้หลัง auth middleware เสมอ
 * ตัวอย่าง: router.post('/', auth, role('admin','secretary'), ctrl.create)
 */
module.exports = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'ไม่ได้รับการยืนยันตัวตน' });
  }
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `สิทธิ์ไม่เพียงพอ ต้องการ: ${allowedRoles.join(' หรือ ')}`
    });
  }
  next();
};
