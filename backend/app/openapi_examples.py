# OpenAPI requestBody examples for Swagger UI customization

# 사용자 회원가입 예시
signup_example = {
    "users": {
        "user_id": "testuser",
        "password": "TestPassword123!",
        "name": "홍길동",
        "phone_number": "01012345678",
        "gender": "male",
        "birthdate": "1990-01-01"
    },
    "user_profiles": {
        "height": 175,
        "weight": 70,
        "financial_status": "안정적",
        "religion": "BUDDHISM",
        "drinking": "REGULAR",
        "smoking": "REGULAR",
        "marital_status": "SINGLE",
        "id_photo_url": "https://example.com/id.jpg",
        "profile_photo_url": "https://example.com/profile.jpg",
        "photo_match_result": "미확인",
        "children": "NO_CHILDREN",
        "education": "07",
        "income": "08",
        "location": "29200",
        "job": "01",
        "hobby": "등산"
    },
    "user_ideal_preferences": {
        "priority_1": "AGE",
        "priority_1_value": "25-35",
        "priority_2": "LOCATION",
        "priority_2_value": "29200"
    }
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