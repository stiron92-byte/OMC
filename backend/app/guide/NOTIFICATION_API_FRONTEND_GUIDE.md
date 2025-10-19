# Notification API 프론트엔드 개발 가이드

## 개요

이 가이드는 프론트엔드 개발자가 Notification API를 사용하여 사용자 알림 기능을 구현하는 방법을 설명합니다.

## API 기본 정보

- **Base URL**: `http://localhost:8000/api/v1`
- **인증**: Bearer Token 필요 (JWT)
- **Content-Type**: `application/json`

## 인증 헤더 설정

모든 API 요청에 다음 헤더를 포함해야 합니다:

```javascript
const headers = {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
};
```

## API 엔드포인트

### 1. 알림 생성

**POST** `/user-notifications/`

새로운 알림을 생성합니다.

#### Request Body

```json
{
  "user_code": "U2500011",
  "notification_type": "match",
  "title": "새로운 매칭 요청",
  "message": "새로운 매칭 요청이 도착했습니다.",
  "status": "unread",
  "related_id": 123,
  "is_active": true
}
```

#### 알림 타입 (notification_type)

- `match`: 매칭 관련 알림
- `message`: 메시지 관련 알림
- `system`: 시스템 알림
- `payment`: 결제 관련 알림
- `call`: 통화 관련 알림
- `survey`: 설문 관련 알림

#### 알림 상태 (status)

- `unread`: 읽지 않음
- `read`: 읽음
- `archived`: 보관됨

#### Response

```json
{
  "id": 1,
  "user_code": "U2500011",
  "notification_type": "match",
  "title": "새로운 매칭 요청",
  "message": "새로운 매칭 요청이 도착했습니다.",
  "status": "unread",
  "related_id": 123,
  "is_active": true,
  "created_at": "2025-01-20T10:30:00Z",
  "updated_at": "2025-01-20T10:30:00Z"
}
```

### 2. 사용자 알림 목록 조회

**GET** `/user-notifications/user/{user_code}`

특정 사용자의 모든 알림을 조회합니다.

#### Query Parameters

- `skip` (optional): 건너뛸 레코드 수 (기본값: 0)
- `limit` (optional): 가져올 레코드 수 (기본값: 100, 최대: 100)

#### Example Request

```javascript
const response = await fetch(
  `/api/v1/user-notifications/user/U2500011?skip=0&limit=20`,
  {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  }
);
```

#### Response

```json
[
  {
    "id": 1,
    "user_code": "U2500011",
    "notification_type": "match",
    "title": "새로운 매칭 요청",
    "message": "새로운 매칭 요청이 도착했습니다.",
    "status": "unread",
    "related_id": 123,
    "is_active": true,
    "created_at": "2025-01-20T10:30:00Z",
    "updated_at": "2025-01-20T10:30:00Z"
  },
  {
    "id": 2,
    "user_code": "U2500011",
    "notification_type": "message",
    "title": "새 메시지",
    "message": "새로운 메시지가 도착했습니다.",
    "status": "read",
    "related_id": 456,
    "is_active": true,
    "created_at": "2025-01-20T09:15:00Z",
    "updated_at": "2025-01-20T09:20:00Z"
  }
]
```

### 3. 읽지 않은 알림 조회

**GET** `/user-notifications/user/{user_code}/unread`

사용자의 읽지 않은 알림만 조회합니다.

#### Example Request

```javascript
const response = await fetch(
  `/api/v1/user-notifications/user/U2500011/unread?skip=0&limit=50`,
  {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  }
);
```

#### Response

```json
[
  {
    "id": 1,
    "user_code": "U2500011",
    "notification_type": "match",
    "title": "새로운 매칭 요청",
    "message": "새로운 매칭 요청이 도착했습니다.",
    "status": "unread",
    "related_id": 123,
    "is_active": true,
    "created_at": "2025-01-20T10:30:00Z",
    "updated_at": "2025-01-20T10:30:00Z"
  }
]
```

### 4. 알림 개수 조회

**GET** `/user-notifications/user/{user_code}/count`

사용자의 알림 개수를 조회합니다.

#### Query Parameters

- `unread_only` (optional): 읽지 않은 알림만 카운트 (기본값: false)

#### Example Request

```javascript
// 전체 알림 개수
const totalResponse = await fetch(
  `/api/v1/user-notifications/user/U2500011/count`,
  { headers }
);

// 읽지 않은 알림 개수만
const unreadResponse = await fetch(
  `/api/v1/user-notifications/user/U2500011/count?unread_only=true`,
  { headers }
);
```

#### Response

```json
{
  "user_code": "U2500011",
  "total_count": 15,
  "unread_only": false
}
```

### 5. 알림 읽음 처리

**PUT** `/user-notifications/{notification_id}/read`

특정 알림을 읽음 상태로 변경합니다.

#### Example Request

```javascript
const response = await fetch(
  `/api/v1/user-notifications/1/read`,
  {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  }
);
```

#### Response

```json
{
  "message": "알림이 읽음 상태로 변경되었습니다",
  "notification_id": 1
}
```

### 6. 모든 알림 읽음 처리

**PUT** `/user-notifications/user/{user_code}/read-all`

사용자의 모든 알림을 읽음 상태로 변경합니다.

#### Example Request

```javascript
const response = await fetch(
  `/api/v1/user-notifications/user/U2500011/read-all`,
  {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  }
);
```

#### Response

```json
{
  "message": "5개의 알림이 읽음 상태로 변경되었습니다",
  "user_code": "U2500011",
  "updated_count": 5
}
```

### 7. 알림 삭제

**DELETE** `/user-notifications/{notification_id}`

특정 알림을 삭제합니다.

#### Example Request

```javascript
const response = await fetch(
  `/api/v1/user-notifications/1`,
  {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  }
);
```

#### Response

```json
{
  "message": "사용자 알림이 성공적으로 삭제되었습니다"
}
```

## 프론트엔드 구현 예시

### React Hook 예시

```javascript
import { useState, useEffect } from 'react';

const useNotifications = (userCode) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/v1/user-notifications/user/${userCode}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
          }
        }
      );
      const data = await response.json();
      setNotifications(data);
    } catch (error) {
      console.error('알림 조회 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await fetch(
        `/api/v1/user-notifications/user/${userCode}/count?unread_only=true`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
          }
        }
      );
      const data = await response.json();
      setUnreadCount(data.total_count);
    } catch (error) {
      console.error('읽지 않은 알림 개수 조회 실패:', error);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await fetch(
        `/api/v1/user-notifications/${notificationId}/read`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // 로컬 상태 업데이트
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId 
            ? { ...notif, status: 'read' }
            : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('알림 읽음 처리 실패:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch(
        `/api/v1/user-notifications/user/${userCode}/read-all`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
          }
        }
      );
      const data = await response.json();
      
      // 로컬 상태 업데이트
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, status: 'read' }))
      );
      setUnreadCount(0);
      
      return data.updated_count;
    } catch (error) {
      console.error('모든 알림 읽음 처리 실패:', error);
      return 0;
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await fetch(
        `/api/v1/user-notifications/${notificationId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // 로컬 상태에서 제거
      setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
      
      // 읽지 않은 알림이었다면 카운트 감소
      const deletedNotif = notifications.find(notif => notif.id === notificationId);
      if (deletedNotif && deletedNotif.status === 'unread') {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('알림 삭제 실패:', error);
    }
  };

  useEffect(() => {
    if (userCode) {
      fetchNotifications();
      fetchUnreadCount();
    }
  }, [userCode]);

  return {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
  };
};

export default useNotifications;
```

### React 컴포넌트 예시

```javascript
import React from 'react';
import useNotifications from './hooks/useNotifications';

const NotificationList = ({ userCode }) => {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = useNotifications(userCode);

  const handleMarkAsRead = (notificationId) => {
    markAsRead(notificationId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  const handleDelete = (notificationId) => {
    if (window.confirm('알림을 삭제하시겠습니까?')) {
      deleteNotification(notificationId);
    }
  };

  if (loading) {
    return <div>알림을 불러오는 중...</div>;
  }

  return (
    <div className="notification-list">
      <div className="notification-header">
        <h2>알림 ({unreadCount}개 읽지 않음)</h2>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllAsRead}>
            모두 읽음 처리
          </button>
        )}
      </div>
      
      <div className="notification-items">
        {notifications.map(notification => (
          <div 
            key={notification.id} 
            className={`notification-item ${notification.status === 'unread' ? 'unread' : ''}`}
          >
            <div className="notification-content">
              <h3>{notification.title}</h3>
              <p>{notification.message}</p>
              <span className="notification-time">
                {new Date(notification.created_at).toLocaleString()}
              </span>
            </div>
            
            <div className="notification-actions">
              {notification.status === 'unread' && (
                <button onClick={() => handleMarkAsRead(notification.id)}>
                  읽음
                </button>
              )}
              <button onClick={() => handleDelete(notification.id)}>
                삭제
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationList;
```

## 에러 처리

### HTTP 상태 코드

- `200`: 성공
- `400`: 잘못된 요청
- `401`: 인증 실패
- `403`: 권한 없음 (본인의 알림만 조회/수정 가능)
- `404`: 알림을 찾을 수 없음
- `500`: 서버 오류

### 에러 응답 예시

```json
{
  "detail": "사용자 알림을 찾을 수 없습니다"
}
```

```json
{
  "detail": "본인의 알림만 조회할 수 있습니다."
}
```

## 주의사항

1. **인증 필수**: 모든 API 요청에 유효한 JWT 토큰이 필요합니다.
2. **권한 체크**: 사용자는 본인의 알림만 조회/수정할 수 있습니다.
3. **페이징**: 대량의 알림이 있을 경우 `skip`과 `limit` 파라미터를 사용하여 페이징 처리하세요.
4. **실시간 업데이트**: WebSocket이나 폴링을 사용하여 실시간 알림 업데이트를 구현할 수 있습니다.
5. **토큰 갱신**: 토큰이 만료된 경우 자동으로 갱신하는 로직을 구현하세요.

## 테스트

### Postman Collection 예시

```json
{
  "info": {
    "name": "Notification API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get User Notifications",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{accessToken}}"
          }
        ],
        "url": {
          "raw": "{{baseUrl}}/user-notifications/user/U2500011",
          "host": ["{{baseUrl}}"],
          "path": ["user-notifications", "user", "U2500011"]
        }
      }
    }
  ]
}
```

이 가이드를 참고하여 프론트엔드에서 알림 기능을 구현하시면 됩니다.
