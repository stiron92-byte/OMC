import os
import json
import requests
from google.oauth2 import service_account
from google.auth.transport.requests import Request

class FCMService:
    def __init__(self, service_account_json: str = None):
        self.service_account_json = service_account_json or os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
        if not self.service_account_json or not os.path.exists(self.service_account_json):
            raise ValueError("Google service account JSON file path must be set in GOOGLE_APPLICATION_CREDENTIALS or passed explicitly.")
        self._credentials = service_account.Credentials.from_service_account_file(
            self.service_account_json,
            scopes=["https://www.googleapis.com/auth/firebase.messaging"]
        )
        self._project_id = self._credentials.project_id
        self._fcm_url = f"https://fcm.googleapis.com/v1/projects/{self._project_id}/messages:send"

    def _get_access_token(self):
        auth_req = Request()
        self._credentials.refresh(auth_req)
        return self._credentials.token

    def send_push(self, registration_ids, title, body, data_message=None):
        """
        registration_ids: str or list of str
        title: Notification title
        body: Notification body
        data_message: dict (optional)
        """
        if isinstance(registration_ids, str):
            registration_ids = [registration_ids]
        results = []
        for token in registration_ids:
            message = {
                "message": {
                    "token": token,
                    "notification": {
                        "title": title,
                        "body": body
                    },
                    "data": data_message or {},
                }
            }
            headers = {
                "Authorization": f"Bearer {self._get_access_token()}",
                "Content-Type": "application/json; UTF-8"
            }
            response = requests.post(self._fcm_url, headers=headers, data=json.dumps(message))
            try:
                response.raise_for_status()
                results.append({"token": token, "success": True, "response": response.json()})
            except Exception as e:
                results.append({"token": token, "success": False, "error": str(e), "response": response.text})
        return results

# 싱글톤 인스턴스
def get_fcm_service():
    return FCMService()

fcm_service = get_fcm_service() 