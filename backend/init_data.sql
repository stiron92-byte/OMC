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
INSERT INTO `location_types` VALUES ('11','서울',1,1),('11110','종로구',1,23),('11140','중구',1,24),('11170','용산구',1,21),('11200','성동구',1,16),('11215','광진구',1,6),('11230','동대문구',1,11),('11260','중랑구',1,25),('11290','성북구',1,17),('11305','강북구',1,3),('11320','도봉구',1,10),('11350','노원구',1,9),('11380','은평구',1,22),('11410','서대문구',1,14),('11440','마포구',1,13),('11470','양천구',1,19),('11500','강서구',1,4),('11530','구로구',1,7),('11545','금천구',1,8),('11560','영등포구',1,20),('11590','동작구',1,12),('11620','관악구',1,5),('11650','서초구',1,15),('11680','강남구',1,1),('11710','송파구',1,18),('11740','강동구',1,2),('26','부산',1,2),('26110','강서구',1,1),('26140','중구',1,15),('26170','동구',1,5),('26200','영도구',1,14),('26230','사상구',1,9),('26260','동래구',1,6),('26290','남구',1,4),('26320','해운대구',1,16),('26350','사하구',1,10),('26380','북구',1,8),('26410','부산진구',1,7),('26425','수영구',1,12),('26440','금정구',1,2),('26470','서구',1,11),('26500','연제구',1,13),('26710','기장군',1,3),('27','대구',1,3),('27110','중구',1,8),('27140','달서구',1,2),('27170','동구',1,4),('27200','북구',1,5),('27230','남구',1,1),('27260','서구',1,6),('27290','수성구',1,7),('27710','달성군',1,3),('28','인천',1,4),('28110','남동구',1,2),('28140','미추홀구',1,4),('28160','중구',1,9),('28177','연수구',1,7),('28185','동구',1,3),('28200','계양구',1,1),('28237','부평구',1,5),('28245','서구',1,6),('28710','옹진군',1,8),('29','광주',1,5),('29110','남구',1,2),('29140','동구',1,3),('29170','북구',1,4),('29200','광산구',1,1),('29210','서구',1,5),('30','대전',1,6),('30110','동구',1,2),('30140','중구',1,5),('30170','서구',1,3),('30200','대덕구',1,1),('30230','유성구',1,4),('31','울산',1,7),('31110','중구',1,1),('31140','남구',1,2),('31170','동구',1,3),('31200','북구',1,4),('31710','울주군',1,5),('36','세종',1,8),('36110','세종시',1,1),('41','경기',1,9),('41100','의정부시',1,45),('41130','성남시',1,18),('41131','성남시 수정구',1,19),('41133','성남시 중원구',1,20),('41135','성남시 분당구',1,21),('41150','수원시',1,22),('41151','수원시 장안구',1,23),('41153','수원시 권선구',1,24),('41155','수원시 팔달구',1,25),('41157','수원시 영통구',1,26),('41170','안산시',1,28),('41171','안산시 상록구',1,29),('41173','안산시 단원구',1,30),('41190','군포시',1,10),('41210','광명시',1,7),('41220','과천시',1,6),('41240','안양시',1,32),('41241','안양시 만안구',1,33),('41243','안양시 동안구',1,34),('41250','구리시',1,9),('41260','하남시',1,48),('41270','안성시',1,31),('41280','고양시',1,2),('41281','고양시 덕양구',1,3),('41285','고양시 일산동구',1,4),('41287','고양시 일산서구',1,5),('41290','김포시',1,11),('41310','시흥시',1,27),('41360','동두천시',1,13),('41410','오산시',1,39),('41430','부천시',1,14),('41431','부천시 오정구',1,15),('41433','부천시 원미구',1,16),('41435','부천시 소사구',1,17),('41440','평택시',1,49),('41450','파주시',1,47),('41460','연천군',1,38),('41480','용인시',1,40),('41481','용인시 처인구',1,41),('41483','용인시 기흥구',1,42),('41485','용인시 수지구',1,43),('41490','화성시',1,51),('41500','이천시',1,46),('41610','가평군',1,1),('41630','남양주시',1,12),('41650','양주시',1,35),('41670','광주시',1,8),('41680','포천시',1,50),('41800','여주시',1,37),('41820','의왕시',1,44),('41830','양평군',1,36),('42','강원',1,10),('42110','춘천시',1,1),('42130','원주시',1,2),('42150','강릉시',1,3),('42170','동해시',1,4),('42190','태백시',1,5),('42210','속초시',1,6),('42230','삼척시',1,7),('42720','홍천군',1,8),('42730','횡성군',1,9),('42750','영월군',1,10),('42760','평창군',1,11),('42770','정선군',1,12),('42780','철원군',1,13),('42790','화천군',1,14),('42800','양구군',1,15),('42810','인제군',1,16),('42820','고성군',1,17),('42830','양양군',1,18),('43','충북',1,11),('43110','청주시',1,1),('43111','청주시 상당구',1,2),('43112','청주시 서원구',1,3),('43113','청주시 흥덕구',1,4),('43114','청주시 청원구',1,5),('43130','충주시',1,6),('43150','제천시',1,7),('43720','보은군',1,8),('43730','옥천군',1,9),('43740','영동군',1,10),('43745','증평군',1,11),('43750','진천군',1,12),('43760','괴산군',1,13),('43770','음성군',1,14),('43800','단양군',1,15),('44','충남',1,12),('44130','천안시',1,1),('44131','천안시 동남구',1,2),('44133','천안시 서북구',1,3),('44150','공주시',1,4),('44180','보령시',1,5),('44200','아산시',1,6),('44210','서산시',1,7),('44230','논산시',1,8),('44250','계룡시',1,9),('44270','당진시',1,10),('44710','금산군',1,11),('44760','부여군',1,12),('44770','서천군',1,13),('44790','청양군',1,14),('44800','홍성군',1,15),('44810','예산군',1,16),('44825','태안군',1,17),('45','전북',1,13),('45110','전주시',1,1),('45111','전주시 완산구',1,2),('45113','전주시 덕진구',1,3),('45130','군산시',1,4),('45140','익산시',1,5),('45180','정읍시',1,6),('45190','남원시',1,7),('45210','김제시',1,8),('45710','완주군',1,9),('45720','진안군',1,10),('45730','무주군',1,11),('45740','장수군',1,12),('45750','임실군',1,13),('45770','순창군',1,14),('45790','고창군',1,15),('45800','부안군',1,16),('46','전남',1,14),('46110','목포시',1,1),('46130','여수시',1,2),('46150','순천시',1,3),('46170','나주시',1,4),('46230','광양시',1,5),('46710','담양군',1,6),('46720','곡성군',1,7),('46730','구례군',1,8),('46770','고흥군',1,9),('46780','보성군',1,10),('46790','화순군',1,11),('46800','장흥군',1,12),('46810','강진군',1,13),('46820','해남군',1,14),('46830','영암군',1,15),('46840','무안군',1,16),('46860','함평군',1,17),('46870','영광군',1,18),('46880','장성군',1,19),('46890','완도군',1,20),('46900','진도군',1,21),('46910','신안군',1,22),('47','경북',1,15),('47110','포항시',1,1),('47111','포항시 남구',1,2),('47113','포항시 북구',1,3),('47130','경주시',1,4),('47150','김천시',1,5),('47170','안동시',1,6),('47190','구미시',1,7),('47210','영주시',1,8),('47230','영천시',1,9),('47250','상주시',1,10),('47280','문경시',1,11),('47290','경산시',1,12),('47720','의성군',1,13),('47730','청송군',1,14),('47750','영양군',1,15),('47760','영덕군',1,16),('47770','청도군',1,17),('47790','고령군',1,18),('47800','성주군',1,19),('47810','칠곡군',1,20),('47820','예천군',1,21),('47900','봉화군',1,22),('47920','울진군',1,23),('47930','울릉군',1,24),('48','경남',1,16),('48120','창원시',1,1),('48121','창원시 의창구',1,2),('48123','창원시 성산구',1,3),('48125','창원시 마산합포구',1,4),('48127','창원시 마산회원구',1,5),('48129','창원시 진해구',1,6),('48170','진주시',1,7),('48220','통영시',1,8),('48240','사천시',1,9),('48250','김해시',1,10),('48270','밀양시',1,11),('48310','거제시',1,12),('48330','양산시',1,13),('48720','의령군',1,14),('48730','함안군',1,15),('48740','창녕군',1,16),('48820','고성군',1,17),('48840','남해군',1,18),('48850','하동군',1,19),('48860','산청군',1,20),('48870','함양군',1,21),('48880','거창군',1,22),('48890','합천군',1,23),('50','제주',1,17),('50110','제주시',1,1),('50130','서귀포시',1,2);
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
-- Table structure for table `survey_options`
--

DROP TABLE IF EXISTS `survey_options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `survey_options` (
  `option_id` int(11) NOT NULL AUTO_INCREMENT,
  `question_id` int(11) NOT NULL,
  `content` text NOT NULL,
  `score` int(11) NOT NULL,
  PRIMARY KEY (`option_id`),
  KEY `question_id` (`question_id`),
  CONSTRAINT `survey_options_ibfk_1` FOREIGN KEY (`question_id`) REFERENCES `survey_questions` (`question_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `survey_options`
--

LOCK TABLES `survey_options` WRITE;
/*!40000 ALTER TABLE `survey_options` DISABLE KEYS */;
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
  `category` varchar(50) NOT NULL,
  `direction` enum('self','other') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`question_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `survey_questions`
--

LOCK TABLES `survey_questions` WRITE;
/*!40000 ALTER TABLE `survey_questions` DISABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_heart_wallet`
--

LOCK TABLES `user_heart_wallet` WRITE;
/*!40000 ALTER TABLE `user_heart_wallet` DISABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_ideal_preferences`
--

LOCK TABLES `user_ideal_preferences` WRITE;
/*!40000 ALTER TABLE `user_ideal_preferences` DISABLE KEYS */;
INSERT INTO `user_ideal_preferences` VALUES (5,'U2500001',1,'AGE','25-35','25-35세','2025-07-03 02:12:37'),(6,'U2500001',2,'location_types','11','서울','2025-07-03 02:12:37'),(7,'U2500001',3,'education_levels','08','대학(4년) 졸업','2025-07-03 02:12:37');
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
  `marketing_push` tinyint(1) DEFAULT 0,
  `match_alerts` tinyint(1) DEFAULT 1,
  `call_alerts` tinyint(1) DEFAULT 1,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`notification_id`),
  KEY `user_code` (`user_code`),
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
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_profiles`
--

LOCK TABLES `user_profiles` WRITE;
/*!40000 ALTER TABLE `user_profiles` DISABLE KEYS */;
INSERT INTO `user_profiles` VALUES (2,'U2500001','H04','W04','11680','안정적','CHRISTIAN','OCCASIONAL','NON_SMOKER','SINGLE','NO_CHILDREN','08','06','05','골프','https://example.com/id4.jpg','https://example.com/profile4.jpg','미확인');
/*!40000 ALTER TABLE `user_profiles` ENABLE KEYS */;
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
  `content` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`review_id`),
  KEY `user_code` (`user_code`),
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
  PRIMARY KEY (`answer_id`),
  KEY `user_code` (`user_code`),
  KEY `question_id` (`question_id`),
  KEY `option_id` (`option_id`),
  CONSTRAINT `user_survey_answers_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `users` (`user_code`) ON DELETE CASCADE,
  CONSTRAINT `user_survey_answers_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `survey_questions` (`question_id`) ON DELETE CASCADE,
  CONSTRAINT `user_survey_answers_ibfk_3` FOREIGN KEY (`option_id`) REFERENCES `survey_options` (`option_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_survey_answers`
--

LOCK TABLES `user_survey_answers` WRITE;
/*!40000 ALTER TABLE `user_survey_answers` DISABLE KEYS */;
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
  PRIMARY KEY (`user_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('U2500001','user','testuser4','$2b$12$oRejhwe1FI0WTfjUnEuzc.ydP03HUo81BN7BJ2MUlJyNSx4AD33zS','박민수','01033334444','male','1988-12-10',0,'2025-07-03 02:12:37');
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

-- Dump completed on 2025-07-03  2:15:43

-- Table structure for table `refresh_tokens`
--
DROP TABLE IF EXISTS `refresh_tokens`;
CREATE TABLE `refresh_tokens` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_code` VARCHAR(8) NOT NULL,
  `token` VARCHAR(255) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `revoked_at` DATETIME DEFAULT NULL,
  `device_info` VARCHAR(255) DEFAULT NULL,
  `ip_address` VARCHAR(64) DEFAULT NULL,
  `user_agent` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_code`) REFERENCES `users`(`user_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
