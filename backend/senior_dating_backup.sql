/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.6.22-MariaDB, for debian-linux-gnu (aarch64)
--
-- Host: localhost    Database: senior_dating
-- ------------------------------------------------------
-- Server version	10.6.22-MariaDB-ubu2004

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `senior_dating`
--

/*!40000 DROP DATABASE IF EXISTS `senior_dating`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `senior_dating` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;

USE `senior_dating`;

--
-- Table structure for table `ai_matching_results`
--

DROP TABLE IF EXISTS `ai_matching_results`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_matching_results` (
  `match_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `matched_user_code` varchar(8) NOT NULL,
  `compatibility_score` int(11) NOT NULL,
  `match_reason` text DEFAULT NULL,
  `matched_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`match_id`),
  KEY `user_code` (`user_code`),
  KEY `matched_user_code` (`matched_user_code`),
  CONSTRAINT `ai_matching_results_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `ai_matching_results_ibfk_2` FOREIGN KEY (`matched_user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ai_matching_results`
--

LOCK TABLES `ai_matching_results` WRITE;
/*!40000 ALTER TABLE `ai_matching_results` DISABLE KEYS */;
/*!40000 ALTER TABLE `ai_matching_results` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `call_logs`
--

DROP TABLE IF EXISTS `call_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `call_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `call_session_id` int(11) NOT NULL,
  `user_code` varchar(8) NOT NULL,
  `event_type` enum('join_session','offer','answer','ice_candidate','call_end') NOT NULL,
  `event_data` text DEFAULT NULL,
  `timestamp` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `call_session_id` (`call_session_id`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `call_logs_ibfk_1` FOREIGN KEY (`call_session_id`) REFERENCES `call_sessions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `call_logs_ibfk_2` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `call_logs`
--

LOCK TABLES `call_logs` WRITE;
/*!40000 ALTER TABLE `call_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `call_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `call_next_steps`
--

DROP TABLE IF EXISTS `call_next_steps`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `call_next_steps` (
  `step_id` int(11) NOT NULL AUTO_INCREMENT,
  `call_id` varchar(20) NOT NULL,
  `user_code` varchar(8) NOT NULL,
  `action` enum('ai_match','write_review','skip') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`step_id`),
  KEY `call_id` (`call_id`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `call_next_steps_ibfk_1` FOREIGN KEY (`call_id`) REFERENCES `random_calls` (`call_id`) ON DELETE CASCADE,
  CONSTRAINT `call_next_steps_ibfk_2` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `call_next_steps`
--

LOCK TABLES `call_next_steps` WRITE;
/*!40000 ALTER TABLE `call_next_steps` DISABLE KEYS */;
/*!40000 ALTER TABLE `call_next_steps` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `call_reports`
--

DROP TABLE IF EXISTS `call_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `call_reports` (
  `report_id` int(11) NOT NULL AUTO_INCREMENT,
  `call_id` varchar(20) NOT NULL,
  `reporter_code` varchar(8) NOT NULL,
  `reported_code` varchar(8) NOT NULL,
  `reason` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`report_id`),
  KEY `call_id` (`call_id`),
  KEY `reporter_code` (`reporter_code`),
  KEY `reported_code` (`reported_code`),
  CONSTRAINT `call_reports_ibfk_1` FOREIGN KEY (`call_id`) REFERENCES `random_calls` (`call_id`) ON DELETE CASCADE,
  CONSTRAINT `call_reports_ibfk_2` FOREIGN KEY (`reporter_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `call_reports_ibfk_3` FOREIGN KEY (`reported_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `call_reports`
--

LOCK TABLES `call_reports` WRITE;
/*!40000 ALTER TABLE `call_reports` DISABLE KEYS */;
/*!40000 ALTER TABLE `call_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `call_sessions`
--

DROP TABLE IF EXISTS `call_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `call_sessions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `session_id` varchar(255) NOT NULL,
  `user_man` varchar(8) NOT NULL,
  `user_woman` varchar(8) NOT NULL,
  `janus_session_id` varchar(255) DEFAULT NULL,
  `janus_handle_id` varchar(255) DEFAULT NULL,
  `status` enum('waiting','connected','ended','failed') DEFAULT 'waiting',
  `start_time` datetime DEFAULT current_timestamp(),
  `end_time` datetime DEFAULT NULL,
  `duration_seconds` int(11) DEFAULT NULL,
  `recording_url` text DEFAULT NULL,
  `stt_text` text DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `session_id` (`session_id`),
  KEY `user_man` (`user_man`),
  KEY `user_woman` (`user_woman`),
  CONSTRAINT `call_sessions_ibfk_1` FOREIGN KEY (`user_man`) REFERENCES `users` (`user_code`),
  CONSTRAINT `call_sessions_ibfk_2` FOREIGN KEY (`user_woman`) REFERENCES `users` (`user_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `call_sessions`
--

LOCK TABLES `call_sessions` WRITE;
/*!40000 ALTER TABLE `call_sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `call_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `children_status_types`
--

DROP TABLE IF EXISTS `children_status_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `children_status_types` (
  `children_code` varchar(20) NOT NULL,
  `display_name` varchar(50) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`children_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `children_status_types`
--

LOCK TABLES `children_status_types` WRITE;
/*!40000 ALTER TABLE `children_status_types` DISABLE KEYS */;
INSERT INTO `children_status_types` VALUES ('DOES_NOT_WANT','자녀 희망 안 함',1,6),('HAS_CHILDREN','자녀 있음',1,2),('LIVES_SEPARATE','자녀 있음 (별거 중)',1,4),('LIVES_TOGETHER','자녀 있음 (동거 중)',1,3),('NO_CHILDREN','자녀 없음',1,1),('UNDECIDED','미정',1,7),('WANTS_CHILDREN','자녀 희망',1,5);
/*!40000 ALTER TABLE `children_status_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comprehensive_matching_scores`
--

DROP TABLE IF EXISTS `comprehensive_matching_scores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `comprehensive_matching_scores` (
  `score_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `candidate_code` varchar(8) NOT NULL,
  `similarity_score` decimal(5,4) NOT NULL CHECK (`similarity_score` >= 0 and `similarity_score` <= 1),
  `complementarity_score` decimal(5,4) NOT NULL CHECK (`complementarity_score` >= 0 and `complementarity_score` <= 1),
  `balance_score` decimal(5,4) NOT NULL CHECK (`balance_score` >= 0 and `balance_score` <= 1),
  `lifestyle_score` decimal(5,4) NOT NULL CHECK (`lifestyle_score` >= 0 and `lifestyle_score` <= 1),
  `total_score` decimal(5,4) NOT NULL CHECK (`total_score` >= 0 and `total_score` <= 1),
  `similarity_breakdown` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`similarity_breakdown`)),
  `complementarity_breakdown` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`complementarity_breakdown`)),
  `balance_breakdown` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`balance_breakdown`)),
  `lifestyle_breakdown` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`lifestyle_breakdown`)),
  `was_matched` tinyint(1) DEFAULT 0,
  `call_duration` int(11) DEFAULT 0,
  `user_rating` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`score_id`),
  UNIQUE KEY `unique_user_candidate` (`user_code`,`candidate_code`),
  KEY `idx_user_code` (`user_code`),
  KEY `idx_candidate_code` (`candidate_code`),
  KEY `idx_total_score` (`total_score`),
  KEY `idx_was_matched` (`was_matched`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `comprehensive_matching_scores_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`),
  CONSTRAINT `comprehensive_matching_scores_ibfk_2` FOREIGN KEY (`candidate_code`) REFERENCES `users` (`user_code`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comprehensive_matching_scores`
--

LOCK TABLES `comprehensive_matching_scores` WRITE;
/*!40000 ALTER TABLE `comprehensive_matching_scores` DISABLE KEYS */;
INSERT INTO `comprehensive_matching_scores` VALUES (1,'U2500004','TEST002',0.9290,0.3750,0.1680,0.5860,0.4933,NULL,NULL,NULL,NULL,0,0,0,'2025-07-18 06:45:13','2025-07-18 06:45:13'),(2,'U2500004','TEST004',0.9290,0.3750,0.1680,0.5860,0.4933,NULL,NULL,NULL,NULL,0,0,0,'2025-07-18 06:45:13','2025-07-18 07:22:12'),(3,'U2500004','TEST006',0.9290,0.3750,0.1680,0.5860,0.4933,NULL,NULL,NULL,NULL,0,0,0,'2025-07-18 06:45:13','2025-07-18 06:45:13'),(4,'U2500004','TEST003',0.9290,0.1250,0.0110,1.0000,0.4478,NULL,NULL,NULL,NULL,0,0,0,'2025-07-18 07:16:07','2025-07-18 07:22:12'),(5,'U2500004','TEST007',0.9290,0.1250,0.0110,1.0000,0.4478,NULL,NULL,NULL,NULL,0,0,0,'2025-07-18 07:16:07','2025-07-18 07:22:12');
/*!40000 ALTER TABLE `comprehensive_matching_scores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `document_verification_log`
--

DROP TABLE IF EXISTS `document_verification_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `document_verification_log` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `log_id` varchar(100) NOT NULL,
  `user_code` varchar(50) NOT NULL,
  `document_id` varchar(100) DEFAULT NULL,
  `action` varchar(50) NOT NULL,
  `action_detail` text DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `log_id` (`log_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `document_verification_log`
--

LOCK TABLES `document_verification_log` WRITE;
/*!40000 ALTER TABLE `document_verification_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `document_verification_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `document_verification_logs`
--

DROP TABLE IF EXISTS `document_verification_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `document_verification_logs` (
  `log_id` varchar(50) NOT NULL,
  `user_code` varchar(8) NOT NULL,
  `document_id` varchar(50) DEFAULT NULL,
  `action` varchar(50) NOT NULL,
  `action_detail` text DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`log_id`),
  KEY `document_id` (`document_id`),
  KEY `ix_document_verification_logs_user_code` (`user_code`),
  CONSTRAINT `document_verification_logs_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`),
  CONSTRAINT `document_verification_logs_ibfk_2` FOREIGN KEY (`document_id`) REFERENCES `user_documents` (`document_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `document_verification_logs`
--

LOCK TABLES `document_verification_logs` WRITE;
/*!40000 ALTER TABLE `document_verification_logs` DISABLE KEYS */;
INSERT INTO `document_verification_logs` VALUES ('LOG_20250718_010859_259dcce0','U2500002','DOC_20250718_010859_4aad9026','UPLOAD','{\"filename\": \"2025\\u1102\\u1167\\u11ab 2\\u110e\\u1161 \\u1112\\u1162\\u11bc\\u1107\\u1169\\u11a8\\u110c\\u116e\\u1110\\u1162\\u11a8 \\u110b\\u1175\\u11b8\\u110c\\u116e\\u110c\\u1161 \\u1106\\u1169\\u110c\\u1175\\u11b8 \\u1100\\u1169\\u11bc\\u1100\\u1169\\u1106\\u116e\\u11ab(2025_6_27_\\u1100\\u1169\\u11bc\\u1100\\u1169) (1).pdf\", \"file_size\": 806209, \"mime_type\": \"application/pdf\"}','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 01:08:59'),('LOG_20250718_010859_b5652116','U2500002','DOC_20250718_010859_4aad9026','REJECTED','{\"reason\": \"\\uc11c\\ub958 \\uac80\\uc99d \\uc2e4\\ud328: \\ubc1c\\uae09\\ubc88\\ud638\\uac00 \\uc720\\ud6a8\\ud558\\uc9c0 \\uc54a\\uc2b5\\ub2c8\\ub2e4.\", \"issue_number\": \"2025\"}',NULL,NULL,'2025-07-18 01:08:59'),('LOG_20250718_042147_ad0739f8','U2500002','DOC_20250718_042147_846f3d89','REJECTED','{\"reason\": \"\\ubc1c\\uae09\\ubc88\\ud638\\ub97c \\ucc3e\\uc744 \\uc218 \\uc5c6\\uc2b5\\ub2c8\\ub2e4.\", \"issue_number\": null}',NULL,NULL,'2025-07-18 04:21:47'),('LOG_20250718_042147_cf5e2156','U2500002','DOC_20250718_042147_846f3d89','UPLOAD','{\"filename\": \"202506 m2u \\u110b\\u116f\\u11af\\u1100\\u1161\\u11ab\\u1107\\u1169\\u1100\\u1169\\u1109\\u1165.pdf\", \"file_size\": 7075049, \"mime_type\": \"application/pdf\"}','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 04:21:47');
/*!40000 ALTER TABLE `document_verification_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `drinking_types`
--

DROP TABLE IF EXISTS `drinking_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `drinking_types` (
  `drinking_code` varchar(20) NOT NULL,
  `display_name` varchar(50) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`drinking_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `drinking_types`
--

LOCK TABLES `drinking_types` WRITE;
/*!40000 ALTER TABLE `drinking_types` DISABLE KEYS */;
INSERT INTO `drinking_types` VALUES ('FORMER','과거 음주자',1,6),('HEAVY','과음하는 편',1,4),('NON_DRINKER','비음주자',1,1),('OCCASIONAL','가끔 마심',1,2),('PREFER_NOT_TO_SAY','응답 거절',1,7),('REGULAR','자주 마심',1,3),('SOCIAL','사회적 음주자',1,5);
/*!40000 ALTER TABLE `drinking_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `education_levels`
--

DROP TABLE IF EXISTS `education_levels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `education_levels` (
  `education_code` varchar(20) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`education_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `education_levels`
--

LOCK TABLES `education_levels` WRITE;
/*!40000 ALTER TABLE `education_levels` DISABLE KEYS */;
INSERT INTO `education_levels` VALUES ('01','없음',1,1),('02','초졸',1,2),('03','중졸',1,3),('04','고졸',1,4),('05','대학(2,3년) 재학',1,5),('06','대학(2,3년) 졸업',1,6),('07','대학(4년) 재학',1,7),('08','대학(4년) 졸업',1,8),('09','대학원 재학',1,9),('10','대학원 졸업',1,10);
/*!40000 ALTER TABLE `education_levels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `faq`
--

DROP TABLE IF EXISTS `faq`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `faq` (
  `faq_id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `category` enum('계정','매칭','88통화','결제','프로필','고객지원') NOT NULL,
  `is_active` tinyint(1) DEFAULT NULL,
  `sort_order` int(11) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`faq_id`),
  KEY `ix_faq_faq_id` (`faq_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `faq`
--

LOCK TABLES `faq` WRITE;
/*!40000 ALTER TABLE `faq` DISABLE KEYS */;
/*!40000 ALTER TABLE `faq` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `heart_transactions`
--

DROP TABLE IF EXISTS `heart_transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `heart_transactions` (
  `transaction_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `amount` int(11) NOT NULL,
  `transaction_type` enum('use','earn') NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`transaction_id`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `heart_transactions_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `heart_transactions`
--

LOCK TABLES `heart_transactions` WRITE;
/*!40000 ALTER TABLE `heart_transactions` DISABLE KEYS */;
/*!40000 ALTER TABLE `heart_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `height_ranges`
--

DROP TABLE IF EXISTS `height_ranges`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `height_ranges` (
  `height_code` varchar(10) NOT NULL,
  `display_name` varchar(50) NOT NULL,
  `min_height` int(11) DEFAULT NULL,
  `max_height` int(11) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`height_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `height_ranges`
--

LOCK TABLES `height_ranges` WRITE;
/*!40000 ALTER TABLE `height_ranges` DISABLE KEYS */;
INSERT INTO `height_ranges` VALUES ('H01','150cm 이하',NULL,150,1,1),('H02','151~160cm',151,160,2,1),('H03','161~170cm',161,170,3,1),('H04','171~180cm',171,180,4,1),('H05','181~190cm',181,190,5,1),('H06','191cm 이상',191,NULL,6,1);
/*!40000 ALTER TABLE `height_ranges` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ideal_priority_types`
--

DROP TABLE IF EXISTS `ideal_priority_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ideal_priority_types` (
  `priority_code` varchar(50) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`priority_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ideal_priority_types`
--

LOCK TABLES `ideal_priority_types` WRITE;
/*!40000 ALTER TABLE `ideal_priority_types` DISABLE KEYS */;
INSERT INTO `ideal_priority_types` VALUES ('AGE','나이',1,1),('children_status_types','자녀 여부',1,5),('drinking_types','음주 여부',1,14),('education_levels','학력',1,12),('height_ranges','키',1,2),('income_levels','연소득',1,6),('job_categories','직업',1,10),('location_types','지역',1,4),('marital_status_types','결혼 여부',1,7),('religion_types','종교',1,8),('smoking_types','흡연 여부',1,13),('weight_ranges','몸무게',1,3);
/*!40000 ALTER TABLE `ideal_priority_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `income_levels`
--

DROP TABLE IF EXISTS `income_levels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `income_levels` (
  `income_code` varchar(20) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`income_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `income_levels`
--

LOCK TABLES `income_levels` WRITE;
/*!40000 ALTER TABLE `income_levels` DISABLE KEYS */;
INSERT INTO `income_levels` VALUES ('01','무소득',1,1),('02','1천만원 미만',1,2),('03','1천만원 이상 ~ 2천만원 미만',1,3),('04','2천만원 이상 ~ 3천만원 미만',1,4),('05','3천만원 이상 ~ 4천만원 미만',1,5),('06','4천만원 이상 ~ 5천만원 미만',1,6),('07','5천만원 이상 ~ 6천만원 미만',1,7),('08','6천만원 이상 ~ 7천만원 미만',1,8),('09','7천만원 이상 ~ 8천만원 미만',1,9),('10','8천만원 이상 ~ 9천만원 미만',1,10),('11','9천만원 이상 ~ 1억원 미만',1,11),('12','1억원 이상',1,12);
/*!40000 ALTER TABLE `income_levels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_categories`
--

DROP TABLE IF EXISTS `job_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_categories` (
  `job_code` varchar(20) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`job_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_categories`
--

LOCK TABLES `job_categories` WRITE;
/*!40000 ALTER TABLE `job_categories` DISABLE KEYS */;
INSERT INTO `job_categories` VALUES ('01','무직',1,1),('02','학생',1,2),('03','공무원',1,3),('0301','일반직',1,1),('0302','경찰',1,2),('0303','소방',1,3),('0304','군인',1,4),('04','교육직',1,4),('0401','유치원 교사',1,1),('0402','초중고 교사',1,2),('0403','대학교수',1,3),('0404','학원강사',1,4),('05','사무직',1,5),('0501','경영지원',1,1),('0502','행정',1,2),('0503','인사',1,3),('0504','총무',1,4),('06','전문직',1,6),('0601','의사',1,1),('0602','변호사',1,2),('0603','회계사',1,3),('0604','약사',1,4),('07','연구직',1,7),('0701','자연과학',1,1),('0702','공학',1,2),('0703','사회과학',1,3),('0704','기타 연구',1,4),('08','생산/기술직',1,8),('0801','기계',1,1),('0802','전기',1,2),('0803','전자',1,3),('0804','건설',1,4),('09','서비스직',1,9),('0901','요식업',1,1),('0902','미용',1,2),('0903','보건보조',1,3),('0904','청소',1,4),('10','영업/마케팅직',1,10),('1001','영업',1,1),('1002','마케팅',1,2),('1003','CS/고객관리',1,3),('11','프리랜서',1,11),('1101','디자이너',1,1),('1102','작가',1,2),('1103','번역가',1,3),('1104','1인 콘텐츠',1,4),('12','자영업',1,12),('1201','식당',1,1),('1202','소매업',1,2),('1203','온라인쇼핑몰',1,3),('13','1차산업',1,13),('1301','농업',1,1),('1302','어업',1,2),('1303','축산업',1,3),('14','예술/문화/엔터',1,14),('1401','음악',1,1),('1402','미술',1,2),('1403','연기',1,3),('1404','영화제작',1,4),('15','기타',1,15);
/*!40000 ALTER TABLE `job_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `location_types`
--

DROP TABLE IF EXISTS `location_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `location_types` (
  `location_code` varchar(20) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`location_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `location_types`
--

LOCK TABLES `location_types` WRITE;
/*!40000 ALTER TABLE `location_types` DISABLE KEYS */;
INSERT INTO `location_types` VALUES ('11','서울',1,1),('11110','서울 종로구',1,23),('11140','서울 중구',1,24),('11170','서울 용산구',1,21),('11200','서울 성동구',1,16),('11215','서울 광진구',1,6),('11230','서울 동대문구',1,11),('11260','서울 중랑구',1,25),('11290','서울 성북구',1,17),('11305','서울 강북구',1,3),('11320','서울 도봉구',1,10),('11350','서울 노원구',1,9),('11380','서울 은평구',1,22),('11410','서울 서대문구',1,14),('11440','서울 마포구',1,13),('11470','서울 양천구',1,19),('11500','서울 강서구',1,4),('11530','서울 구로구',1,7),('11545','서울 금천구',1,8),('11560','서울 영등포구',1,20),('11590','서울 동작구',1,12),('11620','서울 관악구',1,5),('11650','서울 서초구',1,15),('11680','서울 강남구',1,1),('11710','서울 송파구',1,18),('11740','서울 강동구',1,2),('26','부산',1,2),('26110','부산 강서구',1,1),('26140','부산 중구',1,15),('26170','부산 동구',1,5),('26200','부산 영도구',1,14),('26230','부산 사상구',1,9),('26260','부산 동래구',1,6),('26290','부산 남구',1,4),('26320','부산 해운대구',1,16),('26350','부산 사하구',1,10),('26380','부산 북구',1,8),('26410','부산 부산진구',1,7),('26425','부산 수영구',1,12),('26440','부산 금정구',1,2),('26470','부산 서구',1,11),('26500','부산 연제구',1,13),('26710','부산 기장군',1,3),('27','대구',1,3),('27110','대구 중구',1,8),('27140','대구 달서구',1,2),('27170','대구 동구',1,4),('27200','대구 북구',1,5),('27230','대구 남구',1,1),('27260','대구 서구',1,6),('27290','대구 수성구',1,7),('27710','대구 달성군',1,3),('28','인천',1,4),('28110','인천 남동구',1,2),('28140','인천 미추홀구',1,4),('28160','인천 중구',1,9),('28177','인천 연수구',1,7),('28185','인천 동구',1,3),('28200','인천 계양구',1,1),('28237','인천 부평구',1,5),('28245','인천 서구',1,6),('28710','인천 옹진군',1,8),('29','광주',1,5),('29110','광주 남구',1,2),('29140','광주 동구',1,3),('29170','광주 북구',1,4),('29200','광주 광산구',1,1),('29210','광주 서구',1,5),('30','대전',1,6),('30110','대전 동구',1,2),('30140','대전 중구',1,5),('30170','대전 서구',1,3),('30200','대전 대덕구',1,1),('30230','대전 유성구',1,4),('31','울산',1,7),('31110','울산 중구',1,1),('31140','울산 남구',1,2),('31170','울산 동구',1,3),('31200','울산 북구',1,4),('31710','울산 울주군',1,5),('36','세종',1,8),('36110','세종 세종시',1,1),('41','경기',1,9),('41100','경기 의정부시',1,45),('41130','경기 성남시',1,18),('41131','경기 성남시 수정구',1,19),('41133','경기 성남시 중원구',1,20),('41135','경기 성남시 분당구',1,21),('41150','경기 수원시',1,22),('41151','경기 수원시 장안구',1,23),('41153','경기 수원시 권선구',1,24),('41155','경기 수원시 팔달구',1,25),('41157','경기 수원시 영통구',1,26),('41170','경기 안산시',1,28),('41171','경기 안산시 상록구',1,29),('41173','경기 안산시 단원구',1,30),('41190','경기 군포시',1,10),('41210','경기 광명시',1,7),('41220','경기 과천시',1,6),('41240','경기 안양시',1,32),('41241','경기 안양시 만안구',1,33),('41243','경기 안양시 동안구',1,34),('41250','경기 구리시',1,9),('41260','경기 하남시',1,48),('41270','경기 안성시',1,31),('41280','경기 고양시',1,2),('41281','경기 고양시 덕양구',1,3),('41285','경기 고양시 일산동구',1,4),('41287','경기 고양시 일산서구',1,5),('41290','경기 김포시',1,11),('41310','경기 시흥시',1,27),('41360','경기 동두천시',1,13),('41410','경기 오산시',1,39),('41430','경기 부천시',1,14),('41431','경기 부천시 오정구',1,15),('41433','경기 부천시 원미구',1,16),('41435','경기 부천시 소사구',1,17),('41440','경기 평택시',1,49),('41450','경기 파주시',1,47),('41460','경기 연천군',1,38),('41480','경기 용인시',1,40),('41481','경기 용인시 처인구',1,41),('41483','경기 용인시 기흥구',1,42),('41485','경기 용인시 수지구',1,43),('41490','경기 화성시',1,51),('41500','경기 이천시',1,46),('41610','경기 가평군',1,1),('41630','경기 남양주시',1,12),('41650','경기 양주시',1,35),('41670','경기 광주시',1,8),('41680','경기 포천시',1,50),('41800','경기 여주시',1,37),('41820','경기 의왕시',1,44),('41830','경기 양평군',1,36),('42','강원',1,10),('42110','강원 춘천시',1,1),('42130','강원 원주시',1,2),('42150','강원 강릉시',1,3),('42170','강원 동해시',1,4),('42190','강원 태백시',1,5),('42210','강원 속초시',1,6),('42230','강원 삼척시',1,7),('42720','강원 홍천군',1,8),('42730','강원 횡성군',1,9),('42750','강원 영월군',1,10),('42760','강원 평창군',1,11),('42770','강원 정선군',1,12),('42780','강원 철원군',1,13),('42790','강원 화천군',1,14),('42800','강원 양구군',1,15),('42810','강원 인제군',1,16),('42820','강원 고성군',1,17),('42830','강원 양양군',1,18),('43','충북',1,11),('43110','충북 청주시',1,1),('43111','충북 청주시 상당구',1,2),('43112','충북 청주시 서원구',1,3),('43113','충북 청주시 흥덕구',1,4),('43114','충북 청주시 청원구',1,5),('43130','충북 충주시',1,6),('43150','충북 제천시',1,7),('43720','충북 보은군',1,8),('43730','충북 옥천군',1,9),('43740','충북 영동군',1,10),('43745','충북 증평군',1,11),('43750','충북 진천군',1,12),('43760','충북 괴산군',1,13),('43770','충북 음성군',1,14),('43800','충북 단양군',1,15),('44','충남',1,12),('44130','충남 천안시',1,1),('44131','충남 천안시 동남구',1,2),('44133','충남 천안시 서북구',1,3),('44150','충남 공주시',1,4),('44180','충남 보령시',1,5),('44200','충남 아산시',1,6),('44210','충남 서산시',1,7),('44230','충남 논산시',1,8),('44250','충남 계룡시',1,9),('44270','충남 당진시',1,10),('44710','충남 금산군',1,11),('44760','충남 부여군',1,12),('44770','충남 서천군',1,13),('44790','충남 청양군',1,14),('44800','충남 홍성군',1,15),('44810','충남 예산군',1,16),('44825','충남 태안군',1,17),('45','전북',1,13),('45110','전북 전주시',1,1),('45111','전북 전주시 완산구',1,2),('45113','전북 전주시 덕진구',1,3),('45130','전북 군산시',1,4),('45140','전북 익산시',1,5),('45180','전북 정읍시',1,6),('45190','전북 남원시',1,7),('45210','전북 김제시',1,8),('45710','전북 완주군',1,9),('45720','전북 진안군',1,10),('45730','전북 무주군',1,11),('45740','전북 장수군',1,12),('45750','전북 임실군',1,13),('45770','전북 순창군',1,14),('45790','전북 고창군',1,15),('45800','전북 부안군',1,16),('46','전남',1,14),('46110','전남 목포시',1,1),('46130','전남 여수시',1,2),('46150','전남 순천시',1,3),('46170','전남 나주시',1,4),('46230','전남 광양시',1,5),('46710','전남 담양군',1,6),('46720','전남 곡성군',1,7),('46730','전남 구례군',1,8),('46770','전남 고흥군',1,9),('46780','전남 보성군',1,10),('46790','전남 화순군',1,11),('46800','전남 장흥군',1,12),('46810','전남 강진군',1,13),('46820','전남 해남군',1,14),('46830','전남 영암군',1,15),('46840','전남 무안군',1,16),('46860','전남 함평군',1,17),('46870','전남 영광군',1,18),('46880','전남 장성군',1,19),('46890','전남 완도군',1,20),('46900','전남 진도군',1,21),('46910','전남 신안군',1,22),('47','경북',1,15),('47110','경북 포항시',1,1),('47111','경북 포항시 남구',1,2),('47113','경북 포항시 북구',1,3),('47130','경북 경주시',1,4),('47150','경북 김천시',1,5),('47170','경북 안동시',1,6),('47190','경북 구미시',1,7),('47210','경북 영주시',1,8),('47230','경북 영천시',1,9),('47250','경북 상주시',1,10),('47280','경북 문경시',1,11),('47290','경북 경산시',1,12),('47720','경북 의성군',1,13),('47730','경북 청송군',1,14),('47750','경북 영양군',1,15),('47760','경북 영덕군',1,16),('47770','경북 청도군',1,17),('47790','경북 고령군',1,18),('47800','경북 성주군',1,19),('47810','경북 칠곡군',1,20),('47820','경북 예천군',1,21),('47900','경북 봉화군',1,22),('47920','경북 울진군',1,23),('47930','경북 울릉군',1,24),('48','경남',1,16),('48120','경남 창원시',1,1),('48121','경남 창원시 의창구',1,2),('48123','경남 창원시 성산구',1,3),('48125','경남 창원시 마산합포구',1,4),('48127','경남 창원시 마산회원구',1,5),('48129','경남 창원시 진해구',1,6),('48170','경남 진주시',1,7),('48220','경남 통영시',1,8),('48240','경남 사천시',1,9),('48250','경남 김해시',1,10),('48270','경남 밀양시',1,11),('48310','경남 거제시',1,12),('48330','경남 양산시',1,13),('48720','경남 의령군',1,14),('48730','경남 함안군',1,15),('48740','경남 창녕군',1,16),('48820','경남 고성군',1,17),('48840','경남 남해군',1,18),('48850','경남 하동군',1,19),('48860','경남 산청군',1,20),('48870','경남 함양군',1,21),('48880','경남 거창군',1,22),('48890','경남 합천군',1,23),('50','제주',1,17),('50110','제주 제주시',1,1),('50130','제주 서귀포시',1,2);
/*!40000 ALTER TABLE `location_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marital_status_types`
--

DROP TABLE IF EXISTS `marital_status_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `marital_status_types` (
  `status_code` varchar(20) NOT NULL,
  `display_name` varchar(50) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`status_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marital_status_types`
--

LOCK TABLES `marital_status_types` WRITE;
/*!40000 ALTER TABLE `marital_status_types` DISABLE KEYS */;
INSERT INTO `marital_status_types` VALUES ('DIVORCED','이혼',1,3),('MARRIED','기혼',1,2),('REMARRIED','재혼',1,6),('SEPARATED','별거',1,5),('SINGLE','미혼',1,1),('UNKNOWN','확인불가',1,7),('WIDOWED','사별',1,4);
/*!40000 ALTER TABLE `marital_status_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `match_meetings`
--

DROP TABLE IF EXISTS `match_meetings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `match_meetings` (
  `meeting_id` int(11) NOT NULL AUTO_INCREMENT,
  `match_id` int(11) NOT NULL,
  `user_code` varchar(8) NOT NULL,
  `matched_user_code` varchar(8) NOT NULL,
  `scheduled_at` datetime NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `status` enum('scheduled','completed','cancelled') DEFAULT 'scheduled',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`meeting_id`),
  KEY `match_id` (`match_id`),
  KEY `user_code` (`user_code`),
  KEY `matched_user_code` (`matched_user_code`),
  CONSTRAINT `match_meetings_ibfk_1` FOREIGN KEY (`match_id`) REFERENCES `ai_matching_results` (`match_id`) ON DELETE CASCADE,
  CONSTRAINT `match_meetings_ibfk_2` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `match_meetings_ibfk_3` FOREIGN KEY (`matched_user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `match_meetings`
--

LOCK TABLES `match_meetings` WRITE;
/*!40000 ALTER TABLE `match_meetings` DISABLE KEYS */;
/*!40000 ALTER TABLE `match_meetings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `matching_results`
--

DROP TABLE IF EXISTS `matching_results`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `matching_results` (
  `match_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(20) NOT NULL,
  `matched_user_code` varchar(20) NOT NULL,
  `compatibility_score` float DEFAULT NULL,
  `match_reason` varchar(255) DEFAULT NULL,
  `matched_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`match_id`),
  KEY `user_code` (`user_code`),
  KEY `matched_user_code` (`matched_user_code`),
  KEY `ix_matching_results_match_id` (`match_id`),
  CONSTRAINT `matching_results_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`),
  CONSTRAINT `matching_results_ibfk_2` FOREIGN KEY (`matched_user_code`) REFERENCES `users` (`user_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `matching_results`
--

LOCK TABLES `matching_results` WRITE;
/*!40000 ALTER TABLE `matching_results` DISABLE KEYS */;
/*!40000 ALTER TABLE `matching_results` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `matching_rule_configs`
--

DROP TABLE IF EXISTS `matching_rule_configs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `matching_rule_configs` (
  `config_id` int(11) NOT NULL AUTO_INCREMENT,
  `rule_name` enum('similarity','complementarity','balance','lifestyle') NOT NULL,
  `weight` decimal(3,2) DEFAULT 1.00 CHECK (`weight` >= 0 and `weight` <= 1),
  `min_score` decimal(3,2) DEFAULT 0.00,
  `max_score` decimal(3,2) DEFAULT 1.00,
  `balance_target` decimal(5,2) DEFAULT NULL,
  `balance_tolerance` decimal(5,2) DEFAULT NULL,
  `complementarity_factor` decimal(3,2) DEFAULT 1.00,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`config_id`),
  UNIQUE KEY `rule_name` (`rule_name`),
  KEY `idx_rule_name` (`rule_name`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `matching_rule_configs`
--

LOCK TABLES `matching_rule_configs` WRITE;
/*!40000 ALTER TABLE `matching_rule_configs` DISABLE KEYS */;
INSERT INTO `matching_rule_configs` VALUES (1,'similarity',0.40,0.00,1.00,NULL,NULL,NULL,1,'2025-07-05 07:20:16','2025-07-05 07:20:16'),(2,'complementarity',0.30,0.00,1.00,NULL,NULL,1.00,1,'2025-07-05 07:20:16','2025-07-05 07:20:16'),(3,'balance',0.20,0.00,1.00,10.00,2.00,NULL,1,'2025-07-05 07:20:16','2025-07-05 07:20:16'),(4,'lifestyle',0.10,0.00,1.00,NULL,NULL,NULL,1,'2025-07-05 07:20:16','2025-07-05 07:20:16');
/*!40000 ALTER TABLE `matching_rule_configs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `payment_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `amount` int(11) NOT NULL,
  `payment_method` enum('card','bank_transfer','mobile') NOT NULL,
  `status` enum('completed','failed','pending') DEFAULT 'completed',
  `paid_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`payment_id`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `random_calls`
--

DROP TABLE IF EXISTS `random_calls`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `random_calls` (
  `call_id` varchar(20) NOT NULL,
  `user1_code` varchar(8) NOT NULL,
  `user2_code` varchar(8) NOT NULL,
  `scheduled_time` datetime NOT NULL,
  `started_at` datetime DEFAULT NULL,
  `ended_at` datetime DEFAULT NULL,
  `ended_by_user_id` varchar(20) DEFAULT NULL,
  `call_status` enum('scheduled','completed','ended_by_user') DEFAULT 'scheduled',
  `next_action` enum('pending','match_requested','review_written','skipped') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`call_id`),
  UNIQUE KEY `user1_code` (`user1_code`,`user2_code`),
  KEY `user2_code` (`user2_code`),
  KEY `ended_by_user_id` (`ended_by_user_id`),
  CONSTRAINT `random_calls_ibfk_1` FOREIGN KEY (`user1_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `random_calls_ibfk_2` FOREIGN KEY (`user2_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `random_calls_ibfk_3` FOREIGN KEY (`ended_by_user_id`) REFERENCES `users` (`user_code`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `random_calls`
--

LOCK TABLES `random_calls` WRITE;
/*!40000 ALTER TABLE `random_calls` DISABLE KEYS */;
/*!40000 ALTER TABLE `random_calls` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `revoked_at` datetime DEFAULT NULL,
  `device_info` varchar(255) DEFAULT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `refresh_tokens_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`)
) ENGINE=InnoDB AUTO_INCREMENT=59 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES (1,'U2500001','3a61e09a-92e2-485b-afaf-32940d185154','2025-07-17 06:19:30','2025-07-03 06:20:13','iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-03 06:19:30','2025-07-03 06:20:13'),(2,'U2500001','4f30ad19-165e-40e1-a59e-37064539cf53','2025-07-17 06:20:38',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-03 06:20:38','2025-07-03 06:20:38'),(3,'U2500002','d225766f-b5c1-4013-a989-fdfde34d889a','2025-07-22 07:56:15',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-08 07:56:15','2025-07-08 07:56:15'),(4,'U2500002','70c9f2f9-e74c-4451-b139-db4e28269a47','2025-07-23 07:36:21',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-09 07:36:21','2025-07-09 07:36:21'),(5,'U2500002','50238001-f80f-46e6-be57-4a1b774ae828','2025-07-23 07:40:43',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-09 07:40:43','2025-07-09 07:40:43'),(6,'U2500002','e10c3bd9-d916-4ec6-aa53-5b55d05bbfd1','2025-07-23 08:23:48',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-09 08:23:48','2025-07-09 08:23:48'),(7,'U2500002','dd6a520f-2b96-4b82-a615-481a9c466240','2025-07-23 08:26:08',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-09 08:26:08','2025-07-09 08:26:08'),(8,'U2500002','39784f31-fd83-49c5-a19a-bf866112cb58','2025-07-24 00:59:13',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-10 00:59:13','2025-07-10 00:59:13'),(9,'U2500002','3f21f090-fdd2-435a-9936-ef5d6a36147a','2025-07-24 01:14:14',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-10 01:14:14','2025-07-10 01:14:14'),(10,'U2500002','052db637-f351-4f50-8cf3-8fa7bafe89c2','2025-07-24 01:32:18',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-10 01:32:18','2025-07-10 01:32:18'),(11,'U2500002','7dcf1788-941d-426b-98ef-626aaa161cd1','2025-07-24 06:35:16',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-10 06:35:16','2025-07-10 06:35:16'),(12,'U2500002','3fb50ebf-fec0-4ef0-8b06-81736e0c4b23','2025-07-28 07:09:39',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-14 07:09:39','2025-07-14 07:09:39'),(13,'U2500002','638f0ed1-ffc4-44e1-a78d-c4ccba8bcbd8','2025-07-28 07:35:19',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-14 07:35:19','2025-07-14 07:35:19'),(14,'U2500002','06c8d233-d9c3-48d6-8f67-8a97b5146f07','2025-07-28 08:26:02',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-14 08:26:02','2025-07-14 08:26:02'),(15,'U2500002','0a5622de-a51b-4e53-8a2d-34b1b8155ac0','2025-07-29 04:44:14',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-15 04:44:14','2025-07-15 04:44:14'),(16,'U2500002','37e0c397-468e-48aa-bbeb-68530833628a','2025-07-29 04:48:54',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-15 04:48:54','2025-07-15 04:48:54'),(17,'U2500004','dc707191-71f0-4208-8d7d-8dd75d301ee0','2025-07-29 06:50:58','2025-07-15 07:21:00','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-15 06:50:58','2025-07-15 07:21:00'),(18,'U2500002','1fc119b7-1497-4568-ad7f-4e45c27f719e','2025-07-29 07:05:04',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-15 07:05:04','2025-07-15 07:05:04'),(19,'U2500002','f7e31791-74e3-4fbb-aa93-0e7719c3ab1a','2025-07-29 08:03:06',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-15 08:03:06','2025-07-15 08:03:06'),(20,'U2500002','25ecf090-8727-4b34-9e6f-1d0fad6e09c1','2025-07-30 00:50:19',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-16 00:50:19','2025-07-16 00:50:19'),(21,'U2500002','095efdda-c4bc-4c82-9676-38f6473959cc','2025-07-30 00:53:38',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-16 00:53:38','2025-07-16 00:53:38'),(22,'U2500002','cc3bf5ce-d746-486e-8737-db338cb0f724','2025-07-31 01:03:57',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-17 01:03:57','2025-07-17 01:03:57'),(23,'U2500002','2d2cd260-0541-45bd-8f1b-62dc547e0e18','2025-07-31 01:11:08',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-17 01:11:08','2025-07-17 01:11:08'),(24,'U2500002','66b87510-2cb3-46db-a074-7a3738cda08c','2025-07-31 08:49:04',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-17 08:49:04','2025-07-17 08:49:04'),(25,'U2500002','22f83daa-2623-47db-8ebf-9e936df4eb39','2025-07-31 08:56:15',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-17 08:56:15','2025-07-17 08:56:15'),(26,'U2500002','3de022ff-505a-4586-a62b-f91775d3338a','2025-08-01 00:42:44',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 00:42:44','2025-07-18 00:42:44'),(27,'U2500002','e1498113-4057-47bd-be49-69e19d5bd2e7','2025-08-01 00:52:10',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 00:52:10','2025-07-18 00:52:10'),(28,'U2500002','b970a023-3d55-4e48-8b6b-69733a52190f','2025-08-01 01:08:38',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 01:08:38','2025-07-18 01:08:38'),(29,'U2500002','5631689f-01b2-4313-ac40-798ff9666c58','2025-08-01 04:21:16',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 04:21:16','2025-07-18 04:21:16'),(30,'U2500002','fd8c19e9-a8f4-47fa-bf6c-f1aec56d46c7','2025-08-01 04:31:51',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 04:31:51','2025-07-18 04:31:51'),(31,'U2500002','55e45525-5cdd-4d67-84de-3de30cc0c866','2025-08-01 04:45:38',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 04:45:38','2025-07-18 04:45:38'),(32,'TEST001','test_refresh_token_001','2025-08-17 05:12:56',NULL,'iPhone 15','192.168.1.100','Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)','2025-07-18 05:12:56','2025-07-18 05:12:56'),(33,'TEST002','test_refresh_token_002','2025-08-17 05:12:59',NULL,'Galaxy S24','192.168.1.101','Mozilla/5.0 (Android 14)','2025-07-18 05:12:59','2025-07-18 05:12:59'),(34,'TEST003','test_refresh_token_003','2025-08-17 05:12:59',NULL,'iPhone 14','192.168.1.102','Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)','2025-07-18 05:12:59','2025-07-18 05:12:59'),(35,'TEST004','test_refresh_token_004','2025-08-17 05:12:59',NULL,'Galaxy A54','192.168.1.103','Mozilla/5.0 (Android 13)','2025-07-18 05:12:59','2025-07-18 05:12:59'),(36,'TEST005','test_refresh_token_005','2025-08-17 05:12:59',NULL,'iPhone 13','192.168.1.104','Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)','2025-07-18 05:12:59','2025-07-18 05:12:59'),(37,'TEST006','test_refresh_token_006','2025-08-17 05:12:59',NULL,'Galaxy S23','192.168.1.105','Mozilla/5.0 (Android 13)','2025-07-18 05:12:59','2025-07-18 05:12:59'),(38,'TEST007','test_refresh_token_007','2025-08-17 05:12:59',NULL,'iPhone 12','192.168.1.106','Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)','2025-07-18 05:12:59','2025-07-18 05:12:59'),(39,'U2500004','a01498cb-7985-4758-84af-02d1d58bad7d','2025-08-01 05:24:36','2025-07-18 06:12:10','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 05:24:36','2025-07-18 06:12:10'),(40,'U2500002','65f5b13e-4bf8-4f0a-b16b-9a9da2b6db24','2025-08-01 05:31:25',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 05:31:25','2025-07-18 05:31:25'),(41,'U2500002','e1aeb732-35bc-4779-8c9b-055eade9b372','2025-08-01 05:31:48',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 05:31:48','2025-07-18 05:31:48'),(42,'U2500004','e8230350-36fa-4212-b67d-be4b3b5acec4','2025-08-01 06:34:32','2025-07-18 06:56:02','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 06:34:32','2025-07-18 06:56:02'),(43,'U2500001','28c7ef07-1a09-4455-8d03-e9f59d64625a','2025-08-01 06:46:01',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 06:46:01','2025-07-18 06:46:01'),(44,'U2500004','29bcecfc-5020-4872-9a27-49e41d1b0b59','2025-08-01 06:46:28',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 06:46:28','2025-07-18 06:46:28'),(45,'U2500004','1007668c-5095-4e42-be5d-76aa59f66d5a','2025-08-01 06:56:03','2025-07-18 06:56:23','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 06:56:03','2025-07-18 06:56:23'),(46,'U2500004','c975ecec-08c4-4840-80ce-9da8d65d3a6c','2025-08-01 06:56:24','2025-07-18 06:57:15','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 06:56:24','2025-07-18 06:57:15'),(47,'U2500004','a73d7ac9-c168-4ce9-b675-e09de202aa01','2025-08-01 06:57:17','2025-07-18 06:58:09','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 06:57:17','2025-07-18 06:58:09'),(48,'U2500004','76202571-7cc6-481d-9471-3af01cf965cc','2025-08-01 06:58:11','2025-07-18 07:00:01','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 06:58:11','2025-07-18 07:00:01'),(49,'U2500004','174a4677-1fc6-47e4-8118-21a660f1c5c9','2025-08-01 07:00:02','2025-07-18 07:00:37','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 07:00:02','2025-07-18 07:00:37'),(50,'U2500004','d674c140-bb72-4eec-a4b0-3d9bc1cbf477','2025-08-01 07:00:40','2025-07-18 07:03:53','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 07:00:40','2025-07-18 07:03:53'),(51,'U2500004','6c457c4d-67bc-46ef-8a86-ee5537eea1de','2025-08-01 07:02:01',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 07:02:01','2025-07-18 07:02:01'),(52,'U2500004','82ab4672-10a1-4410-b8ef-ae5745f8e689','2025-08-01 07:03:57','2025-07-18 07:06:28','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 07:03:57','2025-07-18 07:06:28'),(53,'U2500004','cdd34f29-b99b-4f5e-927b-2b075ee22aca','2025-08-01 07:12:37',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 07:12:37','2025-07-18 07:12:37'),(54,'U2500004','034f5ba4-d63f-4cd2-aa12-30322f98fbde','2025-08-01 07:21:04','2025-07-18 08:00:57','MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36','2025-07-18 07:21:04','2025-07-18 08:00:57'),(55,'U2500004','8b65cb9d-6688-4ca3-9862-0f41160f8170','2025-08-02 07:43:07',NULL,'MacIntel - Macintosh; Intel Mac OS X 10_15_7','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36','2025-07-19 07:43:07','2025-07-19 07:43:07'),(56,'U2500002','4dd7c57c-1f3c-4fca-acee-c38e4969e7f9','2025-08-05 07:47:46',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36','2025-07-22 07:47:46','2025-07-22 07:47:46'),(57,'U2500002','8ece4d29-fcee-493f-a9a0-12f7ad2898cc','2025-08-05 07:51:43',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36','2025-07-22 07:51:43','2025-07-22 07:51:43'),(58,'U2500002','b0c13b6c-1b78-4ca2-8b2d-54fec12fdeed','2025-08-05 07:54:30',NULL,'iPhone 15 Pro','192.168.65.1','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36','2025-07-22 07:54:30','2025-07-22 07:54:30');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `religion_types`
--

DROP TABLE IF EXISTS `religion_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `religion_types` (
  `religion_code` varchar(20) NOT NULL,
  `display_name` varchar(50) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`religion_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `religion_types`
--

LOCK TABLES `religion_types` WRITE;
/*!40000 ALTER TABLE `religion_types` DISABLE KEYS */;
INSERT INTO `religion_types` VALUES ('BUDDHISM','불교',1,4),('CATHOLIC','천주교',1,3),('CHRISTIAN','기독교',1,2),('HINDUISM','힌두교',1,7),('ISLAM','이슬람교',1,6),('NONE','무교',1,1),('OTHER','기타',1,8),('PREFER_NOT_TO_SAY','응답 거절',1,9),('PROTESTANT','개신교',1,5);
/*!40000 ALTER TABLE `religion_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `smoking_types`
--

DROP TABLE IF EXISTS `smoking_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `smoking_types` (
  `smoking_code` varchar(20) NOT NULL,
  `display_name` varchar(50) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `sort_order` int(11) DEFAULT 0,
  PRIMARY KEY (`smoking_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `smoking_types`
--

LOCK TABLES `smoking_types` WRITE;
/*!40000 ALTER TABLE `smoking_types` DISABLE KEYS */;
INSERT INTO `smoking_types` VALUES ('FORMER','과거 흡연자',1,4),('NON_SMOKER','비흡연자',1,1),('OCCASIONAL','가끔 피움',1,2),('PREFER_NOT_TO_SAY','응답 거절',1,7),('REGULAR','흡연자',1,3),('SOCIAL','사회적 흡연자',1,5),('VAPE_ONLY','전자담배만 사용',1,6);
/*!40000 ALTER TABLE `smoking_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `support_tickets`
--

DROP TABLE IF EXISTS `support_tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `support_tickets` (
  `ticket_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `message` text NOT NULL,
  `status` enum('open','closed') DEFAULT 'open',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`ticket_id`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `support_tickets_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `support_tickets`
--

LOCK TABLES `support_tickets` WRITE;
/*!40000 ALTER TABLE `support_tickets` DISABLE KEYS */;
/*!40000 ALTER TABLE `support_tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `survey_categories`
--

DROP TABLE IF EXISTS `survey_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `survey_categories` (
  `category_id` int(11) NOT NULL AUTO_INCREMENT,
  `category_name` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `weight` decimal(3,2) DEFAULT 1.00,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `category_name` (`category_name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `survey_categories`
--

LOCK TABLES `survey_categories` WRITE;
/*!40000 ALTER TABLE `survey_categories` DISABLE KEYS */;
INSERT INTO `survey_categories` VALUES (1,'유사성','성격과 가치관이 비슷한 사람끼리 매칭',1.20,1,'2025-07-05 07:20:16','2025-07-05 07:20:20'),(2,'상보성','서로 다른 특성을 가진 사람끼리 보완 관계 형성',1.50,1,'2025-07-05 07:20:16','2025-07-05 07:20:20'),(3,'중간선호','극단적인 성향보다는 균형잡힌 조합 선호',1.00,1,'2025-07-05 07:20:16','2025-07-05 07:20:20'),(4,'애착/라이프스타일','일상생활에서 비슷한 패턴을 가진 사람끼리 매칭',1.30,1,'2025-07-05 07:20:16','2025-07-05 07:20:20');
/*!40000 ALTER TABLE `survey_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `survey_options`
--

DROP TABLE IF EXISTS `survey_options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `survey_options` (
  `option_id` int(11) NOT NULL AUTO_INCREMENT,
  `question_id` int(11) NOT NULL,
  `content` text NOT NULL,
  `score` int(11) NOT NULL CHECK (`score` >= 1 and `score` <= 3),
  `option_order` int(11) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`option_id`),
  KEY `idx_question_id` (`question_id`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_option_order` (`option_order`),
  KEY `idx_survey_options_question_active` (`question_id`,`is_active`),
  CONSTRAINT `survey_options_ibfk_1` FOREIGN KEY (`question_id`) REFERENCES `survey_questions` (`question_id`)
) ENGINE=InnoDB AUTO_INCREMENT=121 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `survey_options`
--

LOCK TABLES `survey_options` WRITE;
/*!40000 ALTER TABLE `survey_options` DISABLE KEYS */;
INSERT INTO `survey_options` VALUES (61,1,'미리 준비하고 계획대로 움직이는 걸 좋아합니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(62,1,'어느 정도 계획은 세우지만 상황을 보며 유연하게 합니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(63,1,'즉흥적으로 움직이는 걸 더 선호합니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(64,2,'상대방의 말과 감정을 세심하게 살펴서 맞춰줍니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(65,2,'자연스럽게 대화를 이어갑니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(66,2,'내 할 말 위주로 이야기하고 감정보다는 내용에 집중합니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(67,3,'미래를 위해 저축을 중요하게 생각합니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(68,3,'저축과 소비를 균형 있게 합니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(69,3,'즐길 땐 과감히 쓰는 편입니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(70,4,'신앙 생활이 제 삶에서 매우 중요합니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(71,4,'있긴 하지만 큰 비중은 아닙니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(72,4,'종교는 거의 관심이 없습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(73,5,'항상 가까이 지내며 자주 연락합니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(74,5,'필요할 때 주로 연락을 주고받습니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(75,5,'각자 자유롭게 사는 편이 좋습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(76,6,'가능한 평생 함께할 사람을 찾고 싶습니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(77,6,'함께 하되 상황을 보고 결정하고 싶습니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(78,6,'관계에 구속받기보다는 자유롭고 싶습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(79,7,'분위기를 주도하고 사람들과 적극적으로 어울립니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(80,7,'적당히 어울리고 조용히 있는 시간도 가집니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(81,7,'구석에서 조용히 있거나 빨리 집에 가고 싶어집니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(82,8,'사람들과 어울리며 북적이는 관광지를 좋아합니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(83,8,'관광도 하고 조용한 곳도 즐깁니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(84,8,'한적한 곳에서 휴식을 취하는 게 좋습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(85,9,'먼저 말을 걸고 친해지려 노력합니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(86,9,'상대가 말을 걸면 대화합니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(87,9,'잘 모르는 사람과 대화하는 게 어색합니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(88,10,'친구나 지인들과 만나 시간을 보냅니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(89,10,'가끔 약속이 있으면 나갑니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(90,10,'집에서 혼자 쉬는 시간이 제일 좋습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(91,11,'자주 불안하거나 걱정이 많습니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(92,11,'가끔 그렇지만 대부분 괜찮습니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(93,11,'거의 신경쓰지 않고 넘어갑니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(94,12,'쉽게 예민해져 감정적으로 반응합니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(95,12,'대화로 풀려고 노력합니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(96,12,'대부분 무덤덤하게 넘깁니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(97,13,'금방 속상하고 서운해집니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(98,13,'이해하려 노력합니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(99,13,'크게 신경 쓰지 않습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(100,14,'걱정이 앞서 두렵습니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(101,14,'기대와 걱정이 반반입니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(102,14,'잘 될 거라 낙관적으로 생각합니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(103,15,'하루에도 여러 번 주고받고 싶습니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(104,15,'하루 한두 번 정도면 충분합니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(105,15,'며칠에 한 번 정도 연락하는 것도 괜찮습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(106,16,'밖에서 사람들과 어울리며 보냅니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(107,16,'상황에 따라 집에 있기도, 나가기도 합니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(108,16,'집에서 조용히 쉬는 걸 더 좋아합니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(109,17,'운동, 식단 등 철저히 관리합니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(110,17,'어느 정도 신경 쓰긴 합니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(111,17,'크게 신경 쓰지 않습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(112,18,'즐겁게 참여합니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(113,18,'가끔 참여해 봅니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(114,18,'대부분 사양합니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(115,19,'적극적으로 다시 시작하고 싶습니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(116,19,'좋은 사람이 있으면 생각해볼 수 있습니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(117,19,'크게 생각해본 적 없습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(118,20,'저도 함께 어울리고 싶습니다.',1,1,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(119,20,'필요할 때는 같이 할 수 있습니다.',2,2,1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(120,20,'각자의 시간을 존중하는 편이 좋습니다.',3,3,1,'2025-07-05 07:20:20','2025-07-05 07:20:20');
/*!40000 ALTER TABLE `survey_options` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `survey_questions`
--

DROP TABLE IF EXISTS `survey_questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `survey_questions` (
  `question_id` int(11) NOT NULL AUTO_INCREMENT,
  `content` text NOT NULL,
  `category_id` int(11) NOT NULL,
  `question_type` enum('self','other') NOT NULL,
  `question_order` int(11) NOT NULL,
  `matching_rule` enum('similarity','complementarity','balance','lifestyle') NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`question_id`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_question_order` (`question_order`),
  KEY `idx_matching_rule` (`matching_rule`),
  KEY `idx_survey_questions_category_active` (`category_id`,`is_active`),
  CONSTRAINT `survey_questions_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `survey_categories` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `survey_questions`
--

LOCK TABLES `survey_questions` WRITE;
/*!40000 ALTER TABLE `survey_questions` DISABLE KEYS */;
INSERT INTO `survey_questions` VALUES (1,'약속이나 계획이 생기면 저는:',1,'self',1,'similarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(2,'새로운 사람을 만나면 저는:',1,'self',2,'similarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(3,'저는 경제적인 부분에서:',1,'self',3,'similarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(4,'종교(혹은 신앙)에 대해서 저는:',1,'self',4,'similarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(5,'가족(자녀, 손주)과의 관계는:',1,'self',5,'similarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(6,'저는 배우자(혹은 파트너)와:',1,'self',6,'similarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(7,'파티나 모임 같은 자리가 있으면:',2,'self',7,'complementarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(8,'여행을 간다면:',2,'self',8,'complementarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(9,'모르는 사람들과 처음 만나는 자리에서:',2,'self',9,'complementarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(10,'하루 일과가 끝난 저녁 시간에는:',2,'self',10,'complementarity',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(11,'작은 일에도 불안하거나 신경이 쓰이는 편인가요?',3,'self',11,'balance',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(12,'의견 차이가 생기면:',3,'self',12,'balance',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(13,'상대방이 연락이 늦거나 바빠서 잘 못 만날 때:',3,'self',13,'balance',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(14,'미래를 생각하면:',3,'self',14,'balance',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(15,'연락은 어느 정도가 좋나요?',4,'self',15,'lifestyle',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(16,'주말에는 주로:',4,'self',16,'lifestyle',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(17,'건강 관리를 위해:',4,'self',17,'lifestyle',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(18,'새로운 취미나 모임 제안이 오면:',4,'self',18,'lifestyle',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(19,'재혼(또는 동거, 파트너십)에 대한 생각은:',4,'self',19,'lifestyle',1,'2025-07-05 07:20:20','2025-07-05 07:20:20'),(20,'상대방이 가족(자녀, 손주)과 자주 지내는 것은:',4,'self',20,'lifestyle',1,'2025-07-05 07:20:20','2025-07-05 07:20:20');
/*!40000 ALTER TABLE `survey_questions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_decision`
--

DROP TABLE IF EXISTS `user_decision`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_decision` (
  `decision_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `matched_user_code` varchar(8) NOT NULL,
  `decision` enum('accepted','rejected') NOT NULL,
  `decided_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`decision_id`),
  KEY `user_code` (`user_code`),
  KEY `matched_user_code` (`matched_user_code`),
  CONSTRAINT `user_decision_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `user_decision_ibfk_2` FOREIGN KEY (`matched_user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_decision`
--

LOCK TABLES `user_decision` WRITE;
/*!40000 ALTER TABLE `user_decision` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_decision` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_devices`
--

DROP TABLE IF EXISTS `user_devices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_devices` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `device_id` varchar(100) DEFAULT NULL,
  `fcm_token` varchar(255) NOT NULL,
  `os_type` varchar(20) DEFAULT NULL,
  `app_version` varchar(20) DEFAULT NULL,
  `is_active` varchar(1) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_user_devices_user_active` (`user_code`,`is_active`),
  KEY `ix_user_devices_id` (`id`),
  KEY `idx_fcm_token` (`fcm_token`),
  KEY `idx_user_code` (`user_code`),
  KEY `idx_is_active` (`is_active`),
  KEY `idx_device_id` (`device_id`),
  CONSTRAINT `user_devices_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_devices`
--

LOCK TABLES `user_devices` WRITE;
/*!40000 ALTER TABLE `user_devices` DISABLE KEYS */;
INSERT INTO `user_devices` VALUES (9,'U2500004','web_TW96aWxsYS81LjAg','eCVGEm1mnyU7l3T2KHiYvm:APA91bHnJH7FZc1vbKRYv5Om5hSVuHoUI6FwC9XwYHleLaEKIWvGWs6YHtCOd_bb67y7wj9RPxmllRu11a9qAu4bEnveYa7bKeiSxIlA2qGXLLpfI1IZuP8','macos','1.0.0','N','2025-07-18 07:21:04','2025-07-18 08:00:57'),(10,'U2500004','web_TW96aWxsYS81LjAg','fNjmpw858iruOpbbN6wcIB:APA91bEai8i6imkhRM3C9DF4THT5_UJtBhbY18LEY7rrU-W4iYmBirAhJr_rAhuhT-S2g53Ub6Us041rwIOh4qbtawnMkpOFTgIeAPqLkLwJEBVWPzSgCho','macos','1.0.0','Y','2025-07-19 07:43:07','2025-07-19 07:43:07');
/*!40000 ALTER TABLE `user_devices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_documents`
--

DROP TABLE IF EXISTS `user_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_documents` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `document_id` varchar(100) NOT NULL,
  `user_code` varchar(50) NOT NULL,
  `document_type` varchar(50) NOT NULL,
  `document_status` varchar(20) NOT NULL,
  `original_filename` varchar(255) DEFAULT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `file_size` varchar(20) DEFAULT NULL,
  `mime_type` varchar(100) DEFAULT NULL,
  `extracted_issue_number` varchar(100) DEFAULT NULL,
  `extracted_qr_code` text DEFAULT NULL,
  `verification_result` text DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `uploaded_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `verification_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `file_deleted_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `document_id` (`document_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_documents`
--

LOCK TABLES `user_documents` WRITE;
/*!40000 ALTER TABLE `user_documents` DISABLE KEYS */;
INSERT INTO `user_documents` VALUES (3,'DOC_20250718_010859_4aad9026','U2500002','FAMILY_REGISTER','REJECTED','2025년 2차 행복주택 입주자 모집 공고문(2025_6_27_공고) (1).pdf','uploads/documents/DOC_20250718_010859_4aad9026.pdf','806209','application/pdf','2025',NULL,NULL,'서류 검증 실패: 발급번호가 유효하지 않습니다.','2025-07-18 01:08:59',NULL,'2026-01-14 01:08:59',NULL,NULL),(4,'DOC_20250718_042147_846f3d89','U2500002','FAMILY_REGISTER','REJECTED','202506 m2u 월간보고서.pdf','uploads/documents/DOC_20250718_042147_846f3d89.pdf','7075049','application/pdf',NULL,NULL,NULL,'발급번호를 찾을 수 없습니다.','2025-07-18 04:21:47',NULL,'2026-01-14 04:21:47',NULL,NULL);
/*!40000 ALTER TABLE `user_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_heart_wallet`
--

DROP TABLE IF EXISTS `user_heart_wallet`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_heart_wallet` (
  `wallet_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `heart_balance` int(11) DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`wallet_id`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `user_heart_wallet_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_heart_wallet`
--

LOCK TABLES `user_heart_wallet` WRITE;
/*!40000 ALTER TABLE `user_heart_wallet` DISABLE KEYS */;
INSERT INTO `user_heart_wallet` VALUES (1,'U2500003',1,'2025-07-09 08:40:09'),(2,'U2500004',1,'2025-07-15 06:13:14'),(3,'U2500005',1,'2025-07-17 08:18:29');
/*!40000 ALTER TABLE `user_heart_wallet` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_ideal_preferences`
--

DROP TABLE IF EXISTS `user_ideal_preferences`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_ideal_preferences` (
  `preference_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `priority_order` int(11) NOT NULL,
  `field_code` varchar(50) NOT NULL,
  `desired_code` varchar(50) DEFAULT NULL,
  `desired_value` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`preference_id`),
  KEY `user_code` (`user_code`),
  KEY `field_code` (`field_code`),
  CONSTRAINT `user_ideal_preferences_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `user_ideal_preferences_ibfk_2` FOREIGN KEY (`field_code`) REFERENCES `ideal_priority_types` (`priority_code`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_ideal_preferences`
--

LOCK TABLES `user_ideal_preferences` WRITE;
/*!40000 ALTER TABLE `user_ideal_preferences` DISABLE KEYS */;
INSERT INTO `user_ideal_preferences` VALUES (5,'U2500001',1,'AGE','25-35','25-35세','2025-07-03 02:12:37'),(6,'U2500001',2,'location_types','11','서울','2025-07-03 02:12:37'),(7,'U2500001',3,'education_levels','08','대학(4년) 졸업','2025-07-03 02:12:37'),(8,'U2500002',1,'AGE','25-35','25-35세','2025-07-03 06:21:30'),(9,'U2500002',2,'location_types','11','서울','2025-07-03 06:21:30'),(10,'U2500002',3,'education_levels','08','대학(4년) 졸업','2025-07-03 06:21:30'),(11,'U2500003',1,'AGE','25-35','25-35세','2025-07-09 08:40:09'),(12,'U2500003',2,'location_types','11','서울','2025-07-09 08:40:09'),(13,'U2500003',3,'education_levels','08','대학(4년) 졸업','2025-07-09 08:40:09'),(14,'U2500004',1,'AGE','25-35','25-35세','2025-07-15 06:13:14'),(15,'U2500004',2,'location_types','11','서울','2025-07-15 06:13:14'),(16,'U2500004',3,'education_levels','08','대학(4년) 졸업','2025-07-15 06:13:14'),(17,'U2500005',1,'AGE','25-35','25-35세','2025-07-17 08:18:29'),(18,'U2500005',2,'location_types','11','서울','2025-07-17 08:18:29'),(19,'U2500005',3,'education_levels','08','대학(4년) 졸업','2025-07-17 08:18:29'),(20,'TEST001',1,'religion_types','NONE','무교','2025-07-18 05:12:27'),(21,'TEST001',2,'height_ranges','HEIGHT_160','160-165cm','2025-07-18 05:12:27'),(22,'TEST002',1,'education_levels','UNIVERSITY','대학교 졸업','2025-07-18 05:12:29'),(23,'TEST002',2,'income_levels','INCOME_5000','500만원 이상','2025-07-18 05:12:29'),(24,'TEST003',1,'religion_types','CHRISTIAN','기독교','2025-07-18 05:12:29'),(25,'TEST003',2,'marital_status_types','SINGLE','미혼','2025-07-18 05:12:29'),(26,'TEST004',1,'height_ranges','HEIGHT_175','175cm 이상','2025-07-18 05:12:29'),(27,'TEST004',2,'drinking_types','OCCASIONAL','가끔 마심','2025-07-18 05:12:29'),(28,'TEST005',1,'job_categories','IT','IT/기술','2025-07-18 05:12:29'),(29,'TEST005',2,'children_status_types','NO_CHILDREN','자녀 없음','2025-07-18 05:12:29'),(30,'TEST006',1,'location_types','11','서울','2025-07-18 05:12:29'),(31,'TEST006',2,'smoking_types','NON_SMOKER','비흡연자','2025-07-18 05:12:29'),(32,'TEST007',1,'education_levels','UNIVERSITY','대학교 졸업','2025-07-18 05:12:29'),(33,'TEST007',2,'income_levels','INCOME_4000','400만원 이상','2025-07-18 05:12:29');
/*!40000 ALTER TABLE `user_ideal_preferences` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_ideal_result`
--

DROP TABLE IF EXISTS `user_ideal_result`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_ideal_result` (
  `result_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `category` varchar(50) NOT NULL,
  `score_self` int(11) DEFAULT 0,
  `score_other` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`result_id`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `user_ideal_result_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_ideal_result`
--

LOCK TABLES `user_ideal_result` WRITE;
/*!40000 ALTER TABLE `user_ideal_result` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_ideal_result` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_likes`
--

DROP TABLE IF EXISTS `user_likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_likes` (
  `like_id` int(11) NOT NULL AUTO_INCREMENT,
  `from_user_code` varchar(8) NOT NULL,
  `to_user_code` varchar(8) NOT NULL,
  `like_type` enum('match_meeting','random_call','review') NOT NULL,
  `related_review_id` int(11) DEFAULT NULL,
  `liked_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`like_id`),
  KEY `from_user_code` (`from_user_code`),
  KEY `to_user_code` (`to_user_code`),
  KEY `related_review_id` (`related_review_id`),
  CONSTRAINT `user_likes_ibfk_1` FOREIGN KEY (`from_user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `user_likes_ibfk_2` FOREIGN KEY (`to_user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `user_likes_ibfk_3` FOREIGN KEY (`related_review_id`) REFERENCES `user_reviews` (`review_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_likes`
--

LOCK TABLES `user_likes` WRITE;
/*!40000 ALTER TABLE `user_likes` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_notification_messages`
--

DROP TABLE IF EXISTS `user_notification_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_notification_messages` (
  `notification_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `type` enum('ai_match','random_call','notice','reminder') NOT NULL,
  `title` varchar(100) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `scheduled_at` datetime DEFAULT NULL,
  PRIMARY KEY (`notification_id`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `user_notification_messages_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_notification_messages`
--

LOCK TABLES `user_notification_messages` WRITE;
/*!40000 ALTER TABLE `user_notification_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_notification_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_notifications`
--

DROP TABLE IF EXISTS `user_notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_notifications` (
  `notification_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `notification_type` varchar(20) DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `status` varchar(20) DEFAULT 'unread',
  `related_id` int(11) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT current_timestamp(),
  `marketing_push` tinyint(1) DEFAULT 0,
  `match_alerts` tinyint(1) DEFAULT 1,
  `call_alerts` tinyint(1) DEFAULT 1,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`notification_id`),
  KEY `user_code` (`user_code`),
  KEY `idx_user_code` (`user_code`),
  KEY `idx_notification_type` (`notification_type`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_is_active` (`is_active`),
  CONSTRAINT `user_notifications_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_notifications`
--

LOCK TABLES `user_notifications` WRITE;
/*!40000 ALTER TABLE `user_notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_profiles`
--

DROP TABLE IF EXISTS `user_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_profiles` (
  `profile_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `height` varchar(20) DEFAULT NULL,
  `weight` varchar(20) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `financial_status` varchar(100) DEFAULT NULL,
  `religion` varchar(20) DEFAULT NULL,
  `drinking` varchar(20) DEFAULT NULL,
  `smoking` varchar(20) DEFAULT NULL,
  `marital_status` varchar(20) DEFAULT NULL,
  `children` varchar(20) DEFAULT NULL,
  `education` varchar(20) DEFAULT NULL,
  `income` varchar(20) DEFAULT NULL,
  `job` varchar(20) DEFAULT NULL,
  `hobby` varchar(20) DEFAULT NULL,
  `id_photo_url` varchar(255) DEFAULT NULL,
  `profile_photo_url` varchar(255) DEFAULT NULL,
  `photo_match_result` enum('미확인','일치','불일치') DEFAULT '미확인',
  PRIMARY KEY (`profile_id`),
  KEY `user_code` (`user_code`),
  KEY `religion` (`religion`),
  KEY `drinking` (`drinking`),
  KEY `smoking` (`smoking`),
  KEY `marital_status` (`marital_status`),
  KEY `children` (`children`),
  KEY `education` (`education`),
  KEY `income` (`income`),
  KEY `location` (`location`),
  KEY `job` (`job`),
  KEY `fk_user_profiles_height` (`height`),
  KEY `fk_user_profiles_weight` (`weight`),
  CONSTRAINT `fk_user_profiles_height` FOREIGN KEY (`height`) REFERENCES `height_ranges` (`height_code`),
  CONSTRAINT `fk_user_profiles_weight` FOREIGN KEY (`weight`) REFERENCES `weight_ranges` (`weight_code`),
  CONSTRAINT `user_profiles_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `user_profiles_ibfk_10` FOREIGN KEY (`job`) REFERENCES `job_categories` (`job_code`),
  CONSTRAINT `user_profiles_ibfk_2` FOREIGN KEY (`religion`) REFERENCES `religion_types` (`religion_code`),
  CONSTRAINT `user_profiles_ibfk_3` FOREIGN KEY (`drinking`) REFERENCES `drinking_types` (`drinking_code`),
  CONSTRAINT `user_profiles_ibfk_4` FOREIGN KEY (`smoking`) REFERENCES `smoking_types` (`smoking_code`),
  CONSTRAINT `user_profiles_ibfk_5` FOREIGN KEY (`marital_status`) REFERENCES `marital_status_types` (`status_code`),
  CONSTRAINT `user_profiles_ibfk_6` FOREIGN KEY (`children`) REFERENCES `children_status_types` (`children_code`),
  CONSTRAINT `user_profiles_ibfk_7` FOREIGN KEY (`education`) REFERENCES `education_levels` (`education_code`),
  CONSTRAINT `user_profiles_ibfk_8` FOREIGN KEY (`income`) REFERENCES `income_levels` (`income_code`),
  CONSTRAINT `user_profiles_ibfk_9` FOREIGN KEY (`location`) REFERENCES `location_types` (`location_code`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_profiles`
--

LOCK TABLES `user_profiles` WRITE;
/*!40000 ALTER TABLE `user_profiles` DISABLE KEYS */;
INSERT INTO `user_profiles` VALUES (2,'U2500001','H04','W04','11680','안정적','CHRISTIAN','OCCASIONAL','NON_SMOKER','SINGLE','NO_CHILDREN','08','06','05','골프','https://example.com/id4.jpg','https://example.com/profile4.jpg','미확인'),(3,'U2500002','H04','W03','11680','안정적','BUDDHISM','REGULAR','NON_SMOKER','SINGLE','NO_CHILDREN','08','05','03','등산','https://example.com/id.jpg','https://example.com/profile.jpg','미확인'),(4,'U2500003','H04','W03','11680','안정적','BUDDHISM','REGULAR','NON_SMOKER','SINGLE','NO_CHILDREN','08','05','03','등산','https://example.com/id.jpg','https://example.com/profile.jpg','미확인'),(5,'U2500004','H04','W03','11680','안정적','BUDDHISM','REGULAR','NON_SMOKER','SINGLE','NO_CHILDREN','08','05','03','등산','https://example.com/id.jpg','https://example.com/profile.jpg','미확인'),(6,'U2500005','H04','W03','11680','안정적','BUDDHISM','REGULAR','NON_SMOKER','SINGLE','NO_CHILDREN','08','05','03','등산','https://example.com/id.jpg','https://example.com/profile.jpg','미확인'),(13,'TEST001','H04','W03','11','중상','NONE','OCCASIONAL','NON_SMOKER','SINGLE','NO_CHILDREN','05','06','01','영화감상',NULL,NULL,'미확인'),(14,'TEST002','H04','W04','11','중','BUDDHISM','OCCASIONAL','NON_SMOKER','SINGLE','NO_CHILDREN','06','04','02','독서',NULL,NULL,'미확인'),(15,'TEST003','H01','W05','11','상','CHRISTIAN','SOCIAL','NON_SMOKER','DIVORCED','HAS_CHILDREN','04','08','0303','요가',NULL,NULL,'미확인'),(16,'TEST004','H02','W03','11','중하','NONE','NON_DRINKER','NON_SMOKER','SINGLE','NO_CHILDREN','05','04','0401','쇼핑',NULL,NULL,'미확인'),(17,'TEST005','H03','W02','11','중상','CATHOLIC','REGULAR','FORMER','SINGLE','DOES_NOT_WANT','05','03','0501','등산',NULL,NULL,'미확인'),(18,'TEST006','H05','W01','11','중','NONE','OCCASIONAL','NON_SMOKER','SINGLE','NO_CHILDREN','06','05','0601','그림그리기',NULL,NULL,'미확인'),(19,'TEST007','H04','W03','11','중상','BUDDHISM','SOCIAL','NON_SMOKER','SINGLE','NO_CHILDREN','07','06','0701','프로그래밍',NULL,NULL,'미확인');
/*!40000 ALTER TABLE `user_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_psychological_vectors`
--

DROP TABLE IF EXISTS `user_psychological_vectors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_psychological_vectors` (
  `vector_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `similarity_vector` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`similarity_vector`)),
  `complementarity_vector` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`complementarity_vector`)),
  `balance_vector` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`balance_vector`)),
  `lifestyle_vector` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`lifestyle_vector`)),
  `full_vector` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`full_vector`)),
  `vector_version` int(11) DEFAULT 1,
  `last_updated` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`vector_id`),
  UNIQUE KEY `user_code` (`user_code`),
  KEY `idx_user_code` (`user_code`),
  KEY `idx_vector_version` (`vector_version`),
  CONSTRAINT `user_psychological_vectors_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_psychological_vectors`
--

LOCK TABLES `user_psychological_vectors` WRITE;
/*!40000 ALTER TABLE `user_psychological_vectors` DISABLE KEYS */;
INSERT INTO `user_psychological_vectors` VALUES (1,'TEST001','[1, 2, 3, 2, 1, 3]','[1, 2, 1, 2]','[1, 2, 3, 2]','[1, 2, 3, 2, 1, 3]','[1, 2, 3, 2, 1, 3, 1, 2, 1, 2, 1, 2, 3, 2, 1, 2, 3, 2, 1, 3]',1,'2025-07-18 05:12:49'),(2,'TEST002','[2, 3, 1, 3, 2, 1]','[2, 3, 2, 3]','[2, 3, 1, 3]','[2, 3, 1, 3, 2, 1]','[2, 3, 1, 3, 2, 1, 2, 3, 2, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 1]',1,'2025-07-18 05:12:51'),(3,'TEST003','[1, 2, 3, 2, 1, 3]','[1, 2, 1, 2]','[1, 2, 3, 2]','[1, 2, 3, 2, 1, 3]','[1, 2, 3, 2, 1, 3, 1, 2, 1, 2, 1, 2, 3, 2, 1, 2, 3, 2, 1, 3]',1,'2025-07-18 05:12:51'),(4,'TEST004','[2, 3, 1, 3, 2, 1]','[2, 3, 2, 3]','[2, 3, 1, 3]','[2, 3, 1, 3, 2, 1]','[2, 3, 1, 3, 2, 1, 2, 3, 2, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 1]',1,'2025-07-18 05:12:51'),(5,'TEST005','[1, 2, 3, 2, 1, 3]','[1, 2, 1, 2]','[1, 2, 3, 2]','[1, 2, 3, 2, 1, 3]','[1, 2, 3, 2, 1, 3, 1, 2, 1, 2, 1, 2, 3, 2, 1, 2, 3, 2, 1, 3]',1,'2025-07-18 05:12:51'),(6,'TEST006','[2, 3, 1, 3, 2, 1]','[2, 3, 2, 3]','[2, 3, 1, 3]','[2, 3, 1, 3, 2, 1]','[2, 3, 1, 3, 2, 1, 2, 3, 2, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 1]',1,'2025-07-18 05:12:51'),(7,'TEST007','[1, 2, 3, 2, 1, 3]','[1, 2, 1, 2]','[1, 2, 3, 2]','[1, 2, 3, 2, 1, 3]','[1, 2, 3, 2, 1, 3, 1, 2, 1, 2, 1, 2, 3, 2, 1, 2, 3, 2, 1, 3]',1,'2025-07-18 05:12:51'),(8,'U2500004','[1, 3, 2, 3, 1, 2]','[1, 3, 1, 2]','[1, 3, 2, 2]','[1, 2, 3, 2, 1, 3]','[1, 3, 2, 3, 1, 2, 1, 3, 1, 2, 1, 3, 2, 2, 1, 2, 3, 2, 1, 3]',1,'2025-07-18 05:32:55');
/*!40000 ALTER TABLE `user_psychological_vectors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_recommendation_cache`
--

DROP TABLE IF EXISTS `user_recommendation_cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_recommendation_cache` (
  `cache_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `recommendations` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`recommendations`)),
  `calculated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `expires_at` timestamp NOT NULL DEFAULT '0000-00-00 00:00:00',
  PRIMARY KEY (`cache_id`),
  KEY `idx_user_code` (`user_code`),
  KEY `idx_expires_at` (`expires_at`),
  CONSTRAINT `user_recommendation_cache_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_recommendation_cache`
--

LOCK TABLES `user_recommendation_cache` WRITE;
/*!40000 ALTER TABLE `user_recommendation_cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_recommendation_cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_reviews`
--

DROP TABLE IF EXISTS `user_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_reviews` (
  `review_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `to_user_code` varchar(8) NOT NULL,
  `content` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `review_type` enum('random_call','match_meeting') NOT NULL DEFAULT 'match_meeting',
  PRIMARY KEY (`review_id`),
  KEY `user_code` (`user_code`),
  KEY `fk_user_reviews_to_user` (`to_user_code`),
  CONSTRAINT `fk_user_reviews_to_user` FOREIGN KEY (`to_user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `user_reviews_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_reviews`
--

LOCK TABLES `user_reviews` WRITE;
/*!40000 ALTER TABLE `user_reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_survey_answers`
--

DROP TABLE IF EXISTS `user_survey_answers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_survey_answers` (
  `answer_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` varchar(8) NOT NULL,
  `question_id` int(11) NOT NULL,
  `option_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`answer_id`),
  UNIQUE KEY `unique_user_question` (`user_code`,`question_id`),
  KEY `idx_user_code` (`user_code`),
  KEY `idx_question_id` (`question_id`),
  KEY `idx_option_id` (`option_id`),
  KEY `idx_user_survey_answers_user_question` (`user_code`,`question_id`),
  CONSTRAINT `user_survey_answers_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`),
  CONSTRAINT `user_survey_answers_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `survey_questions` (`question_id`),
  CONSTRAINT `user_survey_answers_ibfk_3` FOREIGN KEY (`option_id`) REFERENCES `survey_options` (`option_id`)
) ENGINE=InnoDB AUTO_INCREMENT=168 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_survey_answers`
--

LOCK TABLES `user_survey_answers` WRITE;
/*!40000 ALTER TABLE `user_survey_answers` DISABLE KEYS */;
INSERT INTO `user_survey_answers` VALUES (2,'U2500002',1,61,'2025-07-15 07:08:12','2025-07-15 07:08:12'),(3,'U2500002',2,64,'2025-07-15 07:08:12','2025-07-15 07:08:12'),(4,'U2500002',3,67,'2025-07-15 07:08:12','2025-07-15 07:08:12'),(5,'U2500002',4,70,'2025-07-15 08:04:51','2025-07-15 08:04:51'),(6,'U2500002',5,75,'2025-07-15 08:04:51','2025-07-15 08:04:51'),(7,'U2500002',6,76,'2025-07-15 08:04:51','2025-07-15 08:04:51'),(8,'TEST001',1,61,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(9,'TEST001',2,64,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(10,'TEST001',3,67,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(11,'TEST001',4,70,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(12,'TEST001',5,73,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(13,'TEST001',6,76,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(14,'TEST001',7,79,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(15,'TEST001',8,82,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(16,'TEST001',9,85,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(17,'TEST001',10,88,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(18,'TEST001',11,91,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(19,'TEST001',12,94,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(20,'TEST001',13,97,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(21,'TEST001',14,100,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(22,'TEST001',15,103,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(23,'TEST001',16,106,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(24,'TEST001',17,109,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(25,'TEST001',18,112,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(26,'TEST001',19,115,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(27,'TEST001',20,118,'2025-07-18 05:12:32','2025-07-18 05:12:32'),(28,'TEST002',1,62,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(29,'TEST002',2,65,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(30,'TEST002',3,68,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(31,'TEST002',4,71,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(32,'TEST002',5,74,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(33,'TEST002',6,77,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(34,'TEST002',7,80,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(35,'TEST002',8,83,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(36,'TEST002',9,86,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(37,'TEST002',10,89,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(38,'TEST002',11,92,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(39,'TEST002',12,95,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(40,'TEST002',13,98,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(41,'TEST002',14,101,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(42,'TEST002',15,104,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(43,'TEST002',16,107,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(44,'TEST002',17,110,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(45,'TEST002',18,113,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(46,'TEST002',19,116,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(47,'TEST002',20,119,'2025-07-18 05:12:36','2025-07-18 05:12:36'),(48,'TEST003',1,61,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(49,'TEST003',2,64,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(50,'TEST003',3,67,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(51,'TEST003',4,70,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(52,'TEST003',5,73,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(53,'TEST003',6,76,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(54,'TEST003',7,79,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(55,'TEST003',8,82,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(56,'TEST003',9,85,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(57,'TEST003',10,88,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(58,'TEST003',11,91,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(59,'TEST003',12,94,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(60,'TEST003',13,97,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(61,'TEST003',14,100,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(62,'TEST003',15,103,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(63,'TEST003',16,106,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(64,'TEST003',17,109,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(65,'TEST003',18,112,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(66,'TEST003',19,115,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(67,'TEST003',20,118,'2025-07-18 05:12:39','2025-07-18 05:12:39'),(68,'TEST004',1,62,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(69,'TEST004',2,65,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(70,'TEST004',3,68,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(71,'TEST004',4,71,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(72,'TEST004',5,74,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(73,'TEST004',6,77,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(74,'TEST004',7,80,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(75,'TEST004',8,83,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(76,'TEST004',9,86,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(77,'TEST004',10,89,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(78,'TEST004',11,92,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(79,'TEST004',12,95,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(80,'TEST004',13,98,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(81,'TEST004',14,101,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(82,'TEST004',15,104,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(83,'TEST004',16,107,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(84,'TEST004',17,110,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(85,'TEST004',18,113,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(86,'TEST004',19,116,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(87,'TEST004',20,119,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(88,'TEST005',1,61,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(89,'TEST005',2,64,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(90,'TEST005',3,67,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(91,'TEST005',4,70,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(92,'TEST005',5,73,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(93,'TEST005',6,76,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(94,'TEST005',7,79,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(95,'TEST005',8,82,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(96,'TEST005',9,85,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(97,'TEST005',10,88,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(98,'TEST005',11,91,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(99,'TEST005',12,94,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(100,'TEST005',13,97,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(101,'TEST005',14,100,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(102,'TEST005',15,103,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(103,'TEST005',16,106,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(104,'TEST005',17,109,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(105,'TEST005',18,112,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(106,'TEST005',19,115,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(107,'TEST005',20,118,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(108,'TEST006',1,62,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(109,'TEST006',2,65,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(110,'TEST006',3,68,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(111,'TEST006',4,71,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(112,'TEST006',5,74,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(113,'TEST006',6,77,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(114,'TEST006',7,80,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(115,'TEST006',8,83,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(116,'TEST006',9,86,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(117,'TEST006',10,89,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(118,'TEST006',11,92,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(119,'TEST006',12,95,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(120,'TEST006',13,98,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(121,'TEST006',14,101,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(122,'TEST006',15,104,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(123,'TEST006',16,107,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(124,'TEST006',17,110,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(125,'TEST006',18,113,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(126,'TEST006',19,116,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(127,'TEST006',20,119,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(128,'TEST007',1,61,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(129,'TEST007',2,64,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(130,'TEST007',3,67,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(131,'TEST007',4,70,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(132,'TEST007',5,73,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(133,'TEST007',6,76,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(134,'TEST007',7,79,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(135,'TEST007',8,82,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(136,'TEST007',9,85,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(137,'TEST007',10,88,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(138,'TEST007',11,91,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(139,'TEST007',12,94,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(140,'TEST007',13,97,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(141,'TEST007',14,100,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(142,'TEST007',15,103,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(143,'TEST007',16,106,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(144,'TEST007',17,109,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(145,'TEST007',18,112,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(146,'TEST007',19,115,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(147,'TEST007',20,118,'2025-07-18 05:12:44','2025-07-18 05:12:44'),(148,'U2500004',1,61,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(149,'U2500004',2,65,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(150,'U2500004',3,67,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(151,'U2500004',4,71,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(152,'U2500004',5,73,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(153,'U2500004',6,76,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(154,'U2500004',7,79,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(155,'U2500004',8,83,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(156,'U2500004',9,85,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(157,'U2500004',10,88,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(158,'U2500004',11,91,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(159,'U2500004',12,95,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(160,'U2500004',13,97,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(161,'U2500004',14,100,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(162,'U2500004',15,103,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(163,'U2500004',16,106,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(164,'U2500004',17,109,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(165,'U2500004',18,112,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(166,'U2500004',19,115,'2025-07-18 05:32:43','2025-07-18 05:32:43'),(167,'U2500004',20,118,'2025-07-18 05:32:43','2025-07-18 05:32:43');
/*!40000 ALTER TABLE `user_survey_answers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_code` varchar(8) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `user_id` varchar(20) DEFAULT NULL,
  `password` varchar(225) NOT NULL,
  `name` varchar(50) NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `gender` enum('male','female') NOT NULL,
  `birthdate` date NOT NULL,
  `is_dormant` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `signup_stage` int(11) NOT NULL DEFAULT 1,
  `nickname` varchar(50) NOT NULL,
  `random_call_consent` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`user_code`),
  UNIQUE KEY `nickname` (`nickname`),
  KEY `idx_users_signup_stage` (`signup_stage`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('TEST001','user','requester01','$2b$12$oRejhwe1FI0WTfjUnEuzc.ydP03HUo81BN7BJ2MUlJyNSx4AD33zS','박테스트','01000000001','male','1997-01-15',0,'2025-07-18 05:06:34',3,'requester_nick',0),('TEST002','user','candidate02','$2b$12$oRejhwe1FI0WTfjUnEuzc.ydP03HUo81BN7BJ2MUlJyNSx4AD33zS','김후보','01000000002','female','1998-03-20',0,'2025-07-18 05:06:37',3,'candidate02_nick',0),('TEST003','user','candidate03','$2b$12$oRejhwe1FI0WTfjUnEuzc.ydP03HUo81BN7BJ2MUlJyNSx4AD33zS','이후보','01000000003','female','1996-07-10',0,'2025-07-18 05:06:37',3,'candidate03_nick',0),('TEST004','user','candidate04','$2b$12$oRejhwe1FI0WTfjUnEuzc.ydP03HUo81BN7BJ2MUlJyNSx4AD33zS','최후보','01000000004','female','1992-12-05',0,'2025-07-18 05:06:37',3,'candidate04_nick',0),('TEST005','user','candidate05','$2b$12$oRejhwe1FI0WTfjUnEuzc.ydP03HUo81BN7BJ2MUlJyNSx4AD33zS','정후보','01000000005','female','1997-09-25',0,'2025-07-18 05:06:37',3,'candidate05_nick',0),('TEST006','user','candidate06','$2b$12$oRejhwe1FI0WTfjUnEuzc.ydP03HUo81BN7BJ2MUlJyNSx4AD33zS','윤후보','01000000006','female','1997-11-18',0,'2025-07-18 05:06:37',3,'candidate06_nick',0),('TEST007','user','candidate07','$2b$12$oRejhwe1FI0WTfjUnEuzc.ydP03HUo81BN7BJ2MUlJyNSx4AD33zS','강후보','01000000007','female','1996-05-30',0,'2025-07-18 05:06:37',3,'candidate07_nick',0),('U2500001','user','testuser4','$2b$12$oRejhwe1FI0WTfjUnEuzc.ydP03HUo81BN7BJ2MUlJyNSx4AD33zS','박민수','01033334444','male','1988-12-10',0,'2025-07-03 02:12:37',1,'user_U2500001',0),('U2500002','user','testuser','$2b$12$6FlgCaeepVU1z0UbKnhMCOe5KRr..DMf8um3p2Cx5gbaSj5JJ2xOm','홍길동','01012345678','male','1990-01-01',0,'2025-07-03 06:21:30',1,'user_U2500002',1),('U2500003','user','testuser5','$2b$12$6pV00dtBxsLpv4GVPZv4z.Hh6kuBAAsZkgYXxv9mwvZ8RgO8cTHFi','홍길동','01012345678','male','1990-01-01',0,'2025-07-09 08:40:09',1,'user_U2500003',0),('U2500004','user','testuser23','$2b$12$Hnpr4ZpEg7/zFUAoOfvdAOAY.HGUIbbWQnBDb42c/krlBc7o/5aim','김디디','01012345678','male','1990-01-01',0,'2025-07-15 06:13:14',1,'user_U2500004',0),('U2500005','user','testuser1234','$2b$12$bT5WQ1.c4uHOzcmVq7ezb.kycmJUmVRQvdo1mNDqsUlDnSBdJGHKy','홍길동','01012345678','male','1990-01-01',0,'2025-07-17 08:18:29',1,'hong123',0);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `weight_ranges`
--

DROP TABLE IF EXISTS `weight_ranges`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `weight_ranges` (
  `weight_code` varchar(10) NOT NULL,
  `display_name` varchar(50) NOT NULL,
  `min_weight` int(11) DEFAULT NULL,
  `max_weight` int(11) DEFAULT NULL,
  `sort_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`weight_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `weight_ranges`
--

LOCK TABLES `weight_ranges` WRITE;
/*!40000 ALTER TABLE `weight_ranges` DISABLE KEYS */;
INSERT INTO `weight_ranges` VALUES ('W01','50kg 이하',NULL,50,1,1),('W02','51~60kg',51,60,2,1),('W03','61~70kg',61,70,3,1),('W04','71~80kg',71,80,4,1),('W05','81~90kg',81,90,5,1),('W06','91kg 이상',91,NULL,6,1);
/*!40000 ALTER TABLE `weight_ranges` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'senior_dating'
--

--
-- Dumping routines for database 'senior_dating'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-08-10 12:13:24
