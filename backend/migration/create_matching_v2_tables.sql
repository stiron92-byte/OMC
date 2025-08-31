-- 새로운 매칭 시스템 v2 테이블 생성 스크립트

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
    INDEX idx_expires_at (expires_at),
    INDEX idx_matching_sessions_status_expires (status, expires_at),
    
    FOREIGN KEY (requester_code) REFERENCES users(user_code) ON DELETE CASCADE,
    FOREIGN KEY (matched_user_code) REFERENCES users(user_code) ON DELETE SET NULL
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
    INDEX idx_status (status),
    INDEX idx_matching_meeting_places_matching_status (matching_id, status),
    
    FOREIGN KEY (matching_id) REFERENCES matching_sessions(matching_id) ON DELETE CASCADE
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
    INDEX idx_result (result),
    INDEX idx_attempted_at (attempted_at),
    INDEX idx_matching_history_user_other (user_code, other_user_code),
    
    FOREIGN KEY (user_code) REFERENCES users(user_code) ON DELETE CASCADE,
    FOREIGN KEY (other_user_code) REFERENCES users(user_code) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 4. 기존 user_devices 테이블의 device_id 컬럼이 이미 VARCHAR(100)인지 확인
-- 만약 INTEGER라면 ALTER TABLE로 변경
-- ALTER TABLE user_devices MODIFY COLUMN device_id VARCHAR(100);

-- 5. 인덱스 최적화
CREATE INDEX IF NOT EXISTS idx_matching_sessions_created_at ON matching_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_matching_meeting_places_created_at ON matching_meeting_places(created_at);
CREATE INDEX IF NOT EXISTS idx_matching_history_created_at ON matching_history(created_at);

-- 6. 뷰 생성 (매칭 상태 조회용)
CREATE OR REPLACE VIEW matching_status_view AS
SELECT 
    ms.session_id,
    ms.matching_id,
    ms.requester_code,
    ms.status,
    ms.matched_user_code,
    ms.expires_at,
    ms.created_at,
    ms.updated_at,
    COUNT(mmp.place_id) as places_count,
    CASE 
        WHEN ms.status = 'matched' THEN '매칭 성사'
        WHEN ms.status = 'waiting_response' THEN '응답 대기중'
        WHEN ms.status = 'searching' THEN '매칭 검색중'
        WHEN ms.status = 'completed' THEN '매칭 완료'
        WHEN ms.status = 'failed' THEN '매칭 실패'
        WHEN ms.status = 'no_candidates' THEN '후보자 없음'
        ELSE '알 수 없음'
    END as status_korean
FROM matching_sessions ms
LEFT JOIN matching_meeting_places mmp ON ms.matching_id = mmp.matching_id
GROUP BY ms.session_id, ms.matching_id, ms.requester_code, ms.status, ms.matched_user_code, ms.expires_at, ms.created_at, ms.updated_at;

-- 7. 트리거 생성 (매칭 완료 시 자동 업데이트)
DELIMITER //
CREATE TRIGGER IF NOT EXISTS matching_complete_trigger
BEFORE UPDATE ON matching_sessions
FOR EACH ROW
BEGIN
    IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
        SET NEW.completed_at = CURRENT_TIMESTAMP;
    END IF;
END//
DELIMITER ;

-- 8. 프로시저 생성 (만료된 매칭 세션 정리)
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS cleanup_expired_matching_sessions()
BEGIN
    UPDATE matching_sessions 
    SET status = 'expired', completed_at = CURRENT_TIMESTAMP
    WHERE expires_at < NOW() 
    AND status IN ('searching', 'waiting_response');
    
    SELECT ROW_COUNT() as cleaned_sessions;
END//
DELIMITER ;

-- 9. 이벤트 생성 (매일 자동 정리)
-- SET GLOBAL event_scheduler = ON;
-- CREATE EVENT IF NOT EXISTS daily_matching_cleanup
-- ON SCHEDULE EVERY 1 DAY
-- STARTS CURRENT_TIMESTAMP
-- DO CALL cleanup_expired_matching_sessions();

-- 10. 권한 설정 (필요시)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON matching_sessions TO 'user'@'%';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON matching_meeting_places TO 'user'@'%';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON matching_history TO 'user'@'%';
