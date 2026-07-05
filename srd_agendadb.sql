/*
 Navicat Premium Data Transfer

 Source Server         : localhost
 Source Server Type    : MySQL
 Source Server Version : 100432 (10.4.32-MariaDB)
 Source Host           : localhost:3306
 Source Schema         : srd_agendadb

 Target Server Type    : MySQL
 Target Server Version : 100432 (10.4.32-MariaDB)
 File Encoding         : 65001

 Date: 24/06/2026 16:25:35
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for action_items
-- ----------------------------
DROP TABLE IF EXISTS `action_items`;
CREATE TABLE `action_items`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` int UNSIGNED NOT NULL,
  `agenda_id` int UNSIGNED NULL DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `assigned_to` int UNSIGNED NULL DEFAULT NULL,
  `due_date` date NULL DEFAULT NULL,
  `priority` enum('low','medium','high','urgent') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'medium',
  `status` enum('open','in_progress','done','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'open',
  `created_by` int UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_ai_agenda`(`agenda_id` ASC) USING BTREE,
  INDEX `fk_ai_creator`(`created_by` ASC) USING BTREE,
  INDEX `idx_ai_meeting`(`meeting_id` ASC) USING BTREE,
  INDEX `idx_ai_assignee`(`assigned_to` ASC) USING BTREE,
  INDEX `idx_ai_due`(`due_date` ASC) USING BTREE,
  INDEX `idx_ai_status`(`status` ASC) USING BTREE,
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
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` int UNSIGNED NOT NULL,
  `order_no` tinyint UNSIGNED NOT NULL DEFAULT 1,
  `title` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `duration_min` smallint UNSIGNED NULL DEFAULT NULL,
  `presenter_id` int UNSIGNED NULL DEFAULT NULL,
  `status` enum('pending','discussed','approved','deferred','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `summary` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT 'สรุปการพิจารณา',
  `resolution` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT 'มติที่ประชุม',
  `summary_by` int UNSIGNED NULL DEFAULT NULL COMMENT 'บันทึกโดย',
  `summary_at` datetime NULL DEFAULT NULL COMMENT 'เวลาที่บันทึก',
  `created_at` datetime NOT NULL DEFAULT current_timestamp,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_ag_presenter`(`presenter_id` ASC) USING BTREE,
  INDEX `fk_ag_summary`(`summary_by` ASC) USING BTREE,
  INDEX `idx_ag_meeting`(`meeting_id` ASC) USING BTREE,
  INDEX `idx_ag_order`(`meeting_id` ASC, `order_no` ASC) USING BTREE,
  CONSTRAINT `fk_ag_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_ag_presenter` FOREIGN KEY (`presenter_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_ag_summary` FOREIGN KEY (`summary_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of agendas
-- ----------------------------
INSERT INTO `agendas` VALUES (1, 1, 1, 'เรื่องประธานแจ้งให้ทราบ', NULL, 15, NULL, 'pending', NULL, NULL, NULL, NULL, '2026-05-25 15:52:47', '2026-05-25 15:52:47');

-- ----------------------------
-- Table structure for documents
-- ----------------------------
DROP TABLE IF EXISTS `documents`;
CREATE TABLE `documents`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `agenda_id` int UNSIGNED NULL DEFAULT NULL,
  `meeting_id` int UNSIGNED NULL DEFAULT NULL,
  `doc_type` enum('file','link') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'file',
  `link_url` varchar(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'URL สำหรับ link type',
  `link_name` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'ชื่อแสดงของ link',
  `filename` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `original_name` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `mime_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `file_size` int UNSIGNED NOT NULL DEFAULT 0,
  `file_path` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `uploaded_by` int UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_d_uploader`(`uploaded_by` ASC) USING BTREE,
  INDEX `idx_d_agenda`(`agenda_id` ASC) USING BTREE,
  INDEX `idx_d_meeting`(`meeting_id` ASC) USING BTREE,
  CONSTRAINT `fk_d_agenda` FOREIGN KEY (`agenda_id`) REFERENCES `agendas` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_d_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_d_uploader` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of documents
-- ----------------------------

-- ----------------------------
-- Table structure for meeting_minutes
-- ----------------------------
DROP TABLE IF EXISTS `meeting_minutes`;
CREATE TABLE `meeting_minutes`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` int UNSIGNED NOT NULL,
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `approved_by` int UNSIGNED NULL DEFAULT NULL,
  `approved_at` datetime NULL DEFAULT NULL,
  `status` enum('draft','pending_approval','approved') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `created_by` int UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `meeting_id`(`meeting_id` ASC) USING BTREE,
  INDEX `fk_mm_approver`(`approved_by` ASC) USING BTREE,
  INDEX `fk_mm_creator`(`created_by` ASC) USING BTREE,
  INDEX `idx_mm_meeting`(`meeting_id` ASC) USING BTREE,
  CONSTRAINT `fk_mm_approver` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_mm_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_mm_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of meeting_minutes
-- ----------------------------
INSERT INTO `meeting_minutes` VALUES (1, 1, '', 4, '2026-05-25 16:23:08', 'approved', 4, '2026-05-25 16:23:03', '2026-05-25 16:23:08');

-- ----------------------------
-- Table structure for meetings
-- ----------------------------
DROP TABLE IF EXISTS `meetings`;
CREATE TABLE `meetings`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `pre_agenda_1` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT 'ก่อนวาระ เรื่องที่ 1',
  `pre_agenda_2` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT 'ก่อนวาระ เรื่องที่ 2',
  `pre_agenda_3` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT 'ก่อนวาระ เรื่องที่ 3',
  `meeting_date` datetime NOT NULL,
  `location` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `meeting_type` enum('regular','urgent','special') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'regular',
  `status` enum('draft','scheduled','ongoing','completed','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `created_by` int UNSIGNED NOT NULL,
  `chairman_id` int UNSIGNED NULL DEFAULT NULL,
  `secretary_id` int UNSIGNED NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_m_chairman`(`chairman_id` ASC) USING BTREE,
  INDEX `fk_m_secretary`(`secretary_id` ASC) USING BTREE,
  INDEX `idx_meeting_date`(`meeting_date` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_created_by`(`created_by` ASC) USING BTREE,
  CONSTRAINT `fk_m_chairman` FOREIGN KEY (`chairman_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `fk_m_created` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `fk_m_secretary` FOREIGN KEY (`secretary_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of meetings
-- ----------------------------
INSERT INTO `meetings` VALUES (1, 'ประชุมคณะกรรมการ', 'ประชุม  Cup 2569', NULL, NULL, NULL, '2026-05-28 18:43:00', 'ห้องประชุมไอยรา', 'regular', 'scheduled', 4, 3, 2, '2026-05-25 15:44:18', '2026-05-25 15:47:52');

-- ----------------------------
-- Table structure for participants
-- ----------------------------
DROP TABLE IF EXISTS `participants`;
CREATE TABLE `participants`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` int UNSIGNED NOT NULL,
  `user_id` int UNSIGNED NOT NULL,
  `role` enum('attendee','observer','invitee') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'attendee',
  `status` enum('pending','accepted','declined','attended') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `invited_at` datetime NOT NULL DEFAULT current_timestamp,
  `responded_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_part`(`meeting_id` ASC, `user_id` ASC) USING BTREE,
  INDEX `idx_p_user`(`user_id` ASC) USING BTREE,
  INDEX `idx_p_meeting`(`meeting_id` ASC) USING BTREE,
  CONSTRAINT `fk_p_meeting` FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_p_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of participants
-- ----------------------------
INSERT INTO `participants` VALUES (1, 1, 4, 'attendee', 'accepted', '2026-05-25 15:44:18', NULL);

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','secretary','user') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
  `department` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `avatar_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uq_employee_id`(`employee_id` ASC) USING BTREE,
  UNIQUE INDEX `uq_email`(`email` ASC) USING BTREE,
  INDEX `idx_role`(`role` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES (1, 'ADMIN001', 'ผู้ดูแลระบบ', 'admin@sirindhorn.go.th', '$2b$10$pHKjeyhbY5zRQqwmM6SSSeEMC.R3s6S6hIW0zp/bVwpwRYKSxTlC.', 'admin', 'ฝ่ายสารสนเทศ', NULL, NULL, 1, '2026-05-08 11:34:21', '2026-05-08 11:34:21');
INSERT INTO `users` VALUES (2, 'viphavani', 'น.ส.วิภวานี บุญประสาร', 'viphavani@sirindhorn.go.th', '$2a$10$zsAcNCKn5aAaqogCmSI0g.Z/r73qQR2NArp.xaTAJsbEjN7Z/W5b2', 'secretary', 'ฝ่ายธุรการ', '', NULL, 1, '2026-05-08 11:34:21', '2026-05-08 13:16:14');
INSERT INTO `users` VALUES (3, 'warut', 'นพ.วรุตม์ เกตุสิริ', 'darkelement@moph.go.th', '$2a$10$y6Rt85T2uk8mgNxLtoQnCuz2zY5uX4pSj.e8kI4znWnvhEdEKe/8W', 'user', 'ฝ่ายแพทย์ EMP001', '', NULL, 1, '2026-05-08 11:34:21', '2026-05-08 13:12:09');
INSERT INTO `users` VALUES (4, 'varawut', 'นายวราวุธ แสงกล้า', 'varawut-sirin@moph.go.th', '$2a$12$cJu0bZtSqKNnrO3G8p59zueV2o0kc3OthV60Ju2rbwYJrlDF5nJsW', 'admin', 'สุขภาพดิจิทัล', '045366311-2 ต่อ 888', '/uploads/avatar_08445b94-bced-4e19-85d9-8e9fb4b3f6de.jpg', 1, '2026-05-08 11:52:55', '2026-05-08 13:10:43');

SET FOREIGN_KEY_CHECKS = 1;
