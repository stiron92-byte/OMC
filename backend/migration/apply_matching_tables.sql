-- Enhanced Matching 테이블 생성 스크립트
-- 홈서버에서 직접 실행

-- 1. 매칭 세션 테이블
CREATE TABLE IF NOT EXISTS matching_sessions (
    session_id INT AUTO_INCREMENT PRIMARY KEY,
    matching_id VARCHAR(50) UNIQUE NOT NULL,
    requester_code VARCHAR(8) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'searching',
    candidates JSON,
    matched_user_code VARCHAR(8),
    matched_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_matching_id (matching_id),
    INDEX idx_requester_code (requester_code),
    INDEX idx_status (status),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 2. 매칭 만남 장소 테이블
CREATE TABLE IF NOT EXISTS matching_meeting_places (
    place_id INT AUTO_INCREMENT PRIMARY KEY,
    matching_id VARCHAR(50) NOT NULL,
    place_name VARCHAR(255) NOT NULL,
    place_address VARCHAR(500) NOT NULL,
    place_type VARCHAR(50),
    place_id_naver VARCHAR(100),
    place_phone VARCHAR(50),
    place_url VARCHAR(500),
    latitude VARCHAR(20),
    longitude VARCHAR(20),
    selected_dates JSON,
    final_date VARCHAR(20),
    final_time VARCHAR(10),
    status VARCHAR(20) NOT NULL DEFAULT 'proposed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_matching_id (matching_id),
    INDEX idx_place_type (place_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 3. 매칭 히스토리 테이블
CREATE TABLE IF NOT EXISTS matching_history (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    matching_id VARCHAR(50) NOT NULL,
    user_code VARCHAR(8) NOT NULL,
    other_user_code VARCHAR(8) NOT NULL,
    result VARCHAR(20) NOT NULL,
    rejection_reason TEXT,
    attempted_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_matching_id (matching_id),
    INDEX idx_user_code (user_code),
    INDEX idx_other_user_code (other_user_code),
    INDEX idx_result (result)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 4. 외래키 제약 조건 추가 (기존 테이블이 생성된 후)
-- ALTER TABLE matching_meeting_places ADD CONSTRAINT fk_matching_meeting_places_matching_id 
-- FOREIGN KEY (matching_id) REFERENCES matching_sessions(matching_id) ON DELETE CASCADE;

-- ALTER TABLE matching_history ADD CONSTRAINT fk_matching_history_user_code 
-- FOREIGN KEY (user_code) REFERENCES users(user_code) ON DELETE CASCADE;

-- ALTER TABLE matching_history ADD CONSTRAINT fk_matching_history_other_user_code 
-- FOREIGN KEY (other_user_code) REFERENCES users(user_code) ON DELETE CASCADE;
