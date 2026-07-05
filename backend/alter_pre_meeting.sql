USE sirindhorn_meeting;

-- เพิ่ม "ก่อนวาระการประชุม" ใน meetings table
ALTER TABLE meetings
  ADD COLUMN IF NOT EXISTS pre_agenda_1 TEXT NULL AFTER description COMMENT 'ก่อนวาระ เรื่องที่ 1',
  ADD COLUMN IF NOT EXISTS pre_agenda_2 TEXT NULL AFTER pre_agenda_1 COMMENT 'ก่อนวาระ เรื่องที่ 2',
  ADD COLUMN IF NOT EXISTS pre_agenda_3 TEXT NULL AFTER pre_agenda_2 COMMENT 'ก่อนวาระ เรื่องที่ 3';

SELECT 'สำเร็จ' AS result;
