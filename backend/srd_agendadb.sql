/*
 Navicat Premium Data Transfer

 Source Server         : 127.0.0.1
 Source Server Type    : MariaDB
 Source Server Version : 100432 (10.4.32-MariaDB)
 Source Host           : 127.0.0.1:3306
 Source Schema         : srd_agendadb

 Target Server Type    : MariaDB
 Target Server Version : 100432 (10.4.32-MariaDB)
 File Encoding         : 65001

 Date: 02/05/2026 16:03:12
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for action_items
-- ----------------------------
DROP TABLE IF EXISTS `action_items`;
CREATE TABLE `action_items`  (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` int(10) UNSIGNED NOT NULL,
  `agenda_id` int(10) UNSIGNED NULL DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `assigned_to` int(10) UNSIGNED NULL DEFAULT NULL,
  `due_date` date NULL DEFAULT NULL,
  `priority` enum('low','medium','high','urgent') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'medium',
  `status` enum('open','in_progress','done','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'open',
  `created_by` int(10) UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_ai_agenda`(`agenda_id`) USING BTREE,
  INDEX `fk_ai_creator`(`created_by`) USING BTREE,
  INDEX `idx_ai_meeting`(`meeting_id`) USING BTREE,
  INDEX `idx_ai_assignee`(`assigned_to`) USING BTREE,
  INDEX `idx_ai_due`(`due_date`) USING BTREE,
  INDEX `idx_ai_status`(`status`) USING BTREE,
  CONSTRAINT `fk_ai_agenda` FOREIGN KEY (`agenda_id`) REFERENCES `agendas` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_ai_assignee` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_ai_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_ai_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of action_items
-- ----------------------------

-- ----------------------------
-- Table structure for agendas
-- ----------------------------
DROP TABLE IF EXISTS `agendas`;
CREATE TABLE `agendas`  (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` int(10) UNSIGNED NOT NULL,
  `order_no` tinyint(3) UNSIGNED NOT NULL DEFAULT 1,
  `title` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `summary` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `resolution` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `summary_by` int(10) UNSIGNED NULL DEFAULT NULL,
  `summary_at` datetime NULL DEFAULT NULL,
  `duration_min` smallint(5) UNSIGNED NULL DEFAULT NULL,
  `presenter_id` int(10) UNSIGNED NULL DEFAULT NULL,
  `status` enum('pending','discussed','approved','deferred','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_ag_presenter`(`presenter_id`) USING BTREE,
  INDEX `idx_ag_meeting`(`meeting_id`) USING BTREE,
  INDEX `idx_ag_order`(`meeting_id`, `order_no`) USING BTREE,
  CONSTRAINT `fk_ag_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_ag_presenter` FOREIGN KEY (`presenter_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of agendas
-- ----------------------------
INSERT INTO `agendas` VALUES (1, 3, 1, 'เรื่องที่ประธานแจ้งให้ที่ประชุมทราบ   ', 'Test ระบบ', 'สรุป 123456', 'บันทึกมติที่ประชุม', 1, '2026-05-02 15:44:12', 10, NULL, 'discussed', '2026-05-02 15:41:11', '2026-05-02 15:44:12');
INSERT INTO `agendas` VALUES (2, 3, 2, 'รับรองรายงานการประชุม ', 'ทดสอบ วาระที่ 2', NULL, NULL, NULL, NULL, 30, NULL, 'pending', '2026-05-02 15:41:39', '2026-05-02 15:41:39');
INSERT INTO `agendas` VALUES (3, 3, 3, 'เรื่องสืบเนื่องติดตาม', 'ทดสอบวาระที่ 3', NULL, NULL, NULL, NULL, 30, NULL, 'pending', '2026-05-02 15:42:02', '2026-05-02 15:42:02');

-- ----------------------------
-- Table structure for documents
-- ----------------------------
DROP TABLE IF EXISTS `documents`;
CREATE TABLE `documents`  (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `agenda_id` int(10) UNSIGNED NULL DEFAULT NULL,
  `doc_type` enum('file','link') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'file',
  `link_url` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `link_name` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `meeting_id` int(10) UNSIGNED NULL DEFAULT NULL,
  `filename` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `original_name` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `mime_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` int(10) UNSIGNED NOT NULL,
  `file_path` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `uploaded_by` int(10) UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_d_uploader`(`uploaded_by`) USING BTREE,
  INDEX `idx_d_agenda`(`agenda_id`) USING BTREE,
  INDEX `idx_d_meeting`(`meeting_id`) USING BTREE,
  CONSTRAINT `fk_d_agenda` FOREIGN KEY (`agenda_id`) REFERENCES `agendas` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_d_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_d_uploader` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of documents
-- ----------------------------
INSERT INTO `documents` VALUES (1, 1, 'file', NULL, NULL, NULL, '4e86d640-9b5d-446e-b72b-d6eb17c197f7.pdf', 'IP PHONE.pdf', 'application/pdf', 472023, '/uploads/4e86d640-9b5d-446e-b72b-d6eb17c197f7.pdf', 1, '2026-05-02 15:44:06');

-- ----------------------------
-- Table structure for meeting_minutes
-- ----------------------------
DROP TABLE IF EXISTS `meeting_minutes`;
CREATE TABLE `meeting_minutes`  (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` int(10) UNSIGNED NOT NULL,
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `approved_by` int(10) UNSIGNED NULL DEFAULT NULL,
  `approved_at` datetime NULL DEFAULT NULL,
  `status` enum('draft','pending_approval','approved') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `created_by` int(10) UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `meeting_id`(`meeting_id`) USING BTREE,
  INDEX `fk_mm_approver`(`approved_by`) USING BTREE,
  INDEX `fk_mm_creator`(`created_by`) USING BTREE,
  INDEX `idx_mm_meeting`(`meeting_id`) USING BTREE,
  CONSTRAINT `fk_mm_approver` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_mm_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_mm_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of meeting_minutes
-- ----------------------------
INSERT INTO `meeting_minutes` VALUES (1, 3, '', 1, '2026-05-02 15:43:09', 'approved', 1, '2026-05-02 15:43:05', '2026-05-02 15:43:09');

-- ----------------------------
-- Table structure for meetings
-- ----------------------------
DROP TABLE IF EXISTS `meetings`;
CREATE TABLE `meetings`  (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `meeting_date` datetime NOT NULL,
  `location` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `meeting_type` enum('regular','urgent','special') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'regular',
  `status` enum('draft','scheduled','ongoing','completed','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `created_by` int(10) UNSIGNED NOT NULL,
  `chairman_id` int(10) UNSIGNED NULL DEFAULT NULL,
  `secretary_id` int(10) UNSIGNED NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_m_chairman`(`chairman_id`) USING BTREE,
  INDEX `fk_m_secretary`(`secretary_id`) USING BTREE,
  INDEX `idx_meeting_date`(`meeting_date`) USING BTREE,
  INDEX `idx_status`(`status`) USING BTREE,
  INDEX `idx_created_by`(`created_by`) USING BTREE,
  CONSTRAINT `fk_m_chairman` FOREIGN KEY (`chairman_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_m_created` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_m_secretary` FOREIGN KEY (`secretary_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of meetings
-- ----------------------------
INSERT INTO `meetings` VALUES (1, 'เลื่อระดับเงินเดือน', 'แจ้งเรื่องการเลื่อระดับเงินเดือน', '2026-05-03 21:30:00', '้ห้องประชุมไอยรา', 'regular', 'scheduled', 2, 4, 3, '2026-05-02 09:50:38', '2026-05-02 10:00:36');
INSERT INTO `meetings` VALUES (2, 'ประชุมคณะบริการบริหาร ครั้งที่ 2 / 2569', 'ประชุมคณะบริการบริหาร ครั้งที่ 2 / 2569 ทดสอบการสร้างวาระการประชุม', '2026-05-12 01:30:00', '', 'regular', 'scheduled', 2, 4, 3, '2026-05-02 10:00:23', '2026-05-02 10:00:43');
INSERT INTO `meetings` VALUES (3, 'ประชุมคณะกรรมการบริหาร ครั้งที่ 3 / 2569', 'ประชุม กกบ. ครั้งที่ 3 / 2569', '2026-05-25 18:30:00', 'ห้องประชุม VIP', 'regular', 'scheduled', 2, 4, 3, '2026-05-02 10:18:58', '2026-05-02 10:19:17');
INSERT INTO `meetings` VALUES (4, 'ประชุมคณะกรรมการบริหาร ครั้งที่ 4 / 2569', 'ประชุมคณะกรรมการบริหาร ครั้งที่ 4 / 2569', '2026-06-02 10:30:00', 'ห้องประชุม เอราวัฯ', 'urgent', 'draft', 3, 4, 3, '2026-05-02 10:21:37', '2026-05-02 10:21:37');
INSERT INTO `meetings` VALUES (5, 'ทดสอบ', 'ทดสอบ', '2026-05-14 02:32:00', NULL, 'regular', 'draft', 3, 4, 3, '2026-05-02 10:33:14', '2026-05-02 10:33:14');
INSERT INTO `meetings` VALUES (6, '123', '121122', '2026-05-02 00:36:00', '123', 'regular', 'draft', 3, 4, 3, '2026-05-02 10:34:40', '2026-05-02 10:34:40');
INSERT INTO `meetings` VALUES (7, 'ประชุมสัญจร 1/2569', 'ประชุมสัญจรครั้งที่ 1', '2026-05-16 10:36:00', 'ไอยรา', 'regular', 'draft', 3, 4, 3, '2026-05-02 10:36:47', '2026-05-02 10:36:47');
INSERT INTO `meetings` VALUES (8, 'ประชุมงานสุขภาพดิจิทัลครั้งที่ 1/2569', 'ประชุมงานสุขภาพดิจิทัลครั้งที่ 1/2569', '2026-05-28 10:40:00', NULL, 'regular', 'draft', 3, 4, 3, '2026-05-02 10:40:53', '2026-05-02 10:40:53');
INSERT INTO `meetings` VALUES (9, 'ประชุมงานสุขภาพดิจิทัล ครั้งที่ 2/2569', 'ประชุมงานสุขภาพดิจิทัล ครั้งที่ 2/2569  ', '2026-05-19 18:52:00', '', 'regular', 'scheduled', 3, 4, 3, '2026-05-02 10:52:52', '2026-05-02 10:53:20');

-- ----------------------------
-- Table structure for participants
-- ----------------------------
DROP TABLE IF EXISTS `participants`;
CREATE TABLE `participants`  (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `role` enum('attendee','observer','invitee') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'attendee',
  `status` enum('pending','accepted','declined','attended') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `invited_at` datetime NOT NULL DEFAULT current_timestamp(),
  `responded_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_part`(`meeting_id`, `user_id`) USING BTREE,
  INDEX `idx_p_user`(`user_id`) USING BTREE,
  INDEX `idx_p_meeting`(`meeting_id`) USING BTREE,
  CONSTRAINT `fk_p_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_p_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of participants
-- ----------------------------
INSERT INTO `participants` VALUES (1, 1, 2, 'attendee', 'accepted', '2026-05-02 09:50:38', NULL);
INSERT INTO `participants` VALUES (2, 2, 2, 'attendee', 'accepted', '2026-05-02 10:00:23', NULL);
INSERT INTO `participants` VALUES (3, 3, 2, 'attendee', 'accepted', '2026-05-02 10:18:58', NULL);
INSERT INTO `participants` VALUES (4, 4, 3, 'attendee', 'accepted', '2026-05-02 10:21:37', NULL);
INSERT INTO `participants` VALUES (5, 5, 3, 'attendee', 'accepted', '2026-05-02 10:33:14', NULL);
INSERT INTO `participants` VALUES (6, 6, 3, 'attendee', 'accepted', '2026-05-02 10:34:40', NULL);
INSERT INTO `participants` VALUES (7, 7, 3, 'attendee', 'accepted', '2026-05-02 10:36:47', NULL);
INSERT INTO `participants` VALUES (8, 8, 3, 'attendee', 'accepted', '2026-05-02 10:40:53', NULL);
INSERT INTO `participants` VALUES (9, 9, 3, 'attendee', 'accepted', '2026-05-02 10:52:52', NULL);

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','secretary','user') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
  `department` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `avatar_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_employee_id`(`employee_id`) USING BTREE,
  UNIQUE INDEX `uq_email`(`email`) USING BTREE,
  INDEX `idx_role`(`role`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES (1, 'ADMIN001', 'ผู้ดูแลระบบ', 'admin@sirindhorn.go.th', '$2a$10$wHCteg9MMZOqYtpW0NaMKO1N5k31UdpUzDpPukEk6eIKlBH3RCa1u', 'admin', 'ฝ่ายสารสนเทศ', NULL, NULL, 1, '2026-05-01 14:56:47', '2026-05-02 09:38:43');
INSERT INTO `users` VALUES (2, 'varawut', 'นายวราวุธ แสงกล้า', 'saengkla@hotmail.com', '$2a$12$zR69Sh5k2tEKXGz3Vhr7J.s5gxrBOkuxEiz.IXWkThQygSd6kPz66', 'admin', 'สุขภาพดิจิทัล', '', NULL, 1, '2026-05-02 09:45:50', '2026-05-02 09:45:50');
INSERT INTO `users` VALUES (3, 'viphavani', 'นางวิภวาณี บุญประสาร', 'viphavani2527@gmail.com', '$2a$12$hvuZyDM25uUue6fuF9ZF..x1j5JC053dseS8D3TLXY62y1RohFrVS', 'secretary', 'บริหารงานทั่วไป', '', NULL, 1, '2026-05-02 09:48:47', '2026-05-02 09:48:47');
INSERT INTO `users` VALUES (4, 'warut', 'นพ.วรุตม์ เกตุสิริ', 'darkelement15@moph.go.th', '$2a$12$6y9bgJQ4uMawVnkxEl5a6.1ytMe8e8V1exia9J7I35b6HV3AYE7T2', 'user', 'กลุ่มการแพทย์', '', NULL, 1, '2026-05-02 09:49:55', '2026-05-02 09:49:55');
INSERT INTO `users` VALUES (5, 'narongchai', 'นายณรงค์ชัย วรรณโคตร', 'hs3ifa@yahoo.com', '$2a$12$qsBRsHQ8iDxyaJN5Smxj9OSJkvrJIFzi9w2vZ2lyAtKHfjpwqe/Xq', 'user', 'กลุ่มงานบริหารงานทั่วไป', '', NULL, 1, '2026-05-02 15:55:32', '2026-05-02 15:55:32');
INSERT INTO `users` VALUES (6, 'niwet', 'นายนิเวส พุ่มจันทร์', 'niwetphumjan2513@moph.go.th', '$2a$12$LTM9z9mWkKG97kaDHpmHJ.D/cINUOyVJmEZSQn.4CgjhPeMctocJm', 'user', 'กลุ่มงานบริการด้านปฐมภูมิและองค์รวม', '', NULL, 1, '2026-05-02 15:56:39', '2026-05-02 15:56:39');
INSERT INTO `users` VALUES (7, 'suwaros', 'นางสาวสุวรส ลีลาศ', 'suwaroslee@moph.go.th', '$2a$12$WzIrhgbsdjx1nrIE/pFMy.XX7K452YLHqTpzKPZ1N1PU6FZjmjxyi', 'user', 'กลุ่มงานเภสัชกรรม', '', NULL, 1, '2026-05-02 15:57:35', '2026-05-02 15:57:35');

SET FOREIGN_KEY_CHECKS = 1;
