const { body } = require('express-validator');

exports.registerRules = [
  body('employee_id').trim().notEmpty().withMessage('กรุณาระบุรหัสพนักงาน'),
  body('full_name').trim().notEmpty().withMessage('กรุณาระบุชื่อ-นามสกุล'),
  body('email').isEmail().withMessage('อีเมลไม่ถูกต้อง').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
];

exports.loginRules = [
  body('login').trim().notEmpty().withMessage('กรุณาระบุอีเมลหรือรหัสพนักงาน'),
  body('password').notEmpty().withMessage('กรุณาระบุรหัสผ่าน')
];

exports.meetingRules = [
  body('title').trim().notEmpty().withMessage('กรุณาระบุชื่อการประชุม'),
  body('meeting_date').notEmpty().withMessage('กรุณาระบุวันและเวลาประชุม')
    .isISO8601().withMessage('รูปแบบวันที่ไม่ถูกต้อง'),
  body('meeting_type').optional()
    .isIn(['regular', 'urgent', 'special']).withMessage('ประเภทไม่ถูกต้อง')
];
