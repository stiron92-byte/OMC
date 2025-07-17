# OpenAPI requestBody examples for Swagger UI customization

# 사용자 회원가입 예시 (실제 마스터테이블 코드값 사용)
signup_example = {
    "users": {
        "user_id": "testuser",
        "password": "TestPassword123!",
        "name": "홍길동",
        "nickname": "hong123",
        "phone_number": "01012345678",
        "gender": "male",
        "birthdate": "1990-01-01"
    },
    "user_profiles": {
        "height": "H04",             # 마스터테이블 코드값: H04 (171~180cm)
        "weight": "W03",             # 마스터테이블 코드값: W03 (61~70kg)
        "financial_status": "안정적",
        "religion": "BUDDHISM",  # 마스터테이블 코드값: BUDDHISM
        "drinking": "REGULAR",   # 마스터테이블 코드값: REGULAR
        "smoking": "NON_SMOKER", # 마스터테이블 코드값: NON_SMOKER
        "marital_status": "SINGLE", # 마스터테이블 코드값: SINGLE
        "id_photo_url": "https://example.com/id.jpg",
        "profile_photo_url": "https://example.com/profile.jpg",
        "photo_match_result": "미확인",
        "children": "NO_CHILDREN", # 마스터테이블 코드값: NO_CHILDREN
        "education": "08",         # 마스터테이블 코드값: 08 (대학(4년) 졸업)
        "income": "05",            # 마스터테이블 코드값: 05 (3천만원 이상 ~ 4천만원 미만)
        "location": "11680",       # 마스터테이블 코드값: 11680 (강남구)
        "job": "03",               # 마스터테이블 코드값: 03 (공무원)
        "hobby": "등산"
    },
    "user_ideal_preferences": {
        "preferences": [
            {
                "priority_order": 1,
                "field_code": "AGE",
                "desired_code": "25-35",
                "desired_value": "25-35세"
            },
            {
                "priority_order": 2,
                "field_code": "location_types",
                "desired_code": "11",
                "desired_value": "서울"
            },
            {
                "priority_order": 3,
                "field_code": "education_levels",
                "desired_code": "08",
                "desired_value": "대학(4년) 졸업"
            }
        ]
    }
}

# 아이디 중복체크 예시
check_user_id_example = {
    "user_id": "testuser123"
}

# 인증 관련 예시
login_example = {
    "user_id": "testuser",
    "password": "TestPassword123!",
    "device_info": "iPhone 15 Pro"
}
refresh_example = {
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsImV4cCI6MTczNTY4MDAwMH0.example"
}
verify_access_example = {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsInJvbGUiOiJ1c2VyIiwiZXhwIjoxNzM1NjgwMDAwfQ.example"
} 