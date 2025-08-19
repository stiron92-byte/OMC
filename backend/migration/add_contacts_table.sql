-- 연락처 테이블 추가 마이그레이션
-- 실행 날짜: 2024-01-15

-- user_contacts 테이블 생성
CREATE TABLE IF NOT EXISTS `user_contacts` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_code` VARCHAR(8) NOT NULL,
    `contacts_data` TEXT NOT NULL COMMENT 'JSON 형태의 연락처 데이터',
    `contacts_hash` VARCHAR(64) NOT NULL COMMENT '연락처 해시 (매칭 시 빠른 검색을 위해)',
    `is_active` CHAR(1) DEFAULT 'Y' NOT NULL COMMENT 'Y: 활성, N: 비활성',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- 인덱스
    INDEX `idx_user_contacts_user_code` (`user_code`),
    INDEX `idx_user_contacts_hash` (`contacts_hash`),
    INDEX `idx_user_contacts_active` (`is_active`),
    
    -- 외래키 제약조건
    FOREIGN KEY (`user_code`) REFERENCES `users`(`user_code`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='사용자 연락처 정보 테이블';

-- 업로드 디렉토리 생성 확인 (애플리케이션에서 자동 생성됨)
-- uploads/profile_photos/ 디렉토리가 존재하는지 확인하고 없으면 생성

-- 마이그레이션 완료 로그
INSERT INTO `migration_logs` (`migration_name`, `executed_at`, `status`) 
VALUES ('add_contacts_table', NOW(), 'completed')
ON DUPLICATE KEY UPDATE `executed_at` = NOW(), `status` = 'completed';
