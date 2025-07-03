import aiohttp
import json
import asyncio
from typing import Dict, Any, Optional
import os
from dotenv import load_dotenv

load_dotenv()

class JanusService:
    def __init__(self):
        self.janus_url = os.getenv("JANUS_URL", "http://janus:8088")
        self.session = None
        self.session_id = None
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def create_session(self) -> str:
        """Janus 세션 생성"""
        if not self.session:
            self.session = aiohttp.ClientSession()
            
        payload = {
            "janus": "create",
            "transaction": "session_" + str(asyncio.get_event_loop().time())
        }
        
        async with self.session.post(f"{self.janus_url}/janus", json=payload) as response:
            result = await response.json()
            if result.get("janus") == "success":
                self.session_id = result["data"]["id"]
                return str(self.session_id)
            else:
                raise Exception(f"Failed to create Janus session: {result}")
    
    async def create_handle(self, plugin: str = "janus.plugin.audiobridge") -> str:
        """Janus 핸들 생성"""
        if not self.session_id:
            await self.create_session()
            
        payload = {
            "janus": "attach",
            "plugin": plugin,
            "transaction": "handle_" + str(asyncio.get_event_loop().time())
        }
        
        async with self.session.post(f"{self.janus_url}/janus/{self.session_id}", json=payload) as response:
            result = await response.json()
            if result.get("janus") == "success":
                return str(result["data"]["id"])
            else:
                raise Exception(f"Failed to create Janus handle: {result}")
    
    async def create_room(self, room_id: int, room_name: str) -> Dict[str, Any]:
        """오디오 브리지 룸 생성"""
        handle_id = await self.create_handle()
        
        payload = {
            "janus": "message",
            "transaction": "room_" + str(asyncio.get_event_loop().time()),
            "body": {
                "request": "create",
                "room": room_id,
                "description": room_name,
                "record": True,
                "record_file": f"/recordings/room_{room_id}.wav",
                "stt": True,
                "stt_language": "ko"
            }
        }
        
        async with self.session.post(f"{self.janus_url}/janus/{self.session_id}/{handle_id}", json=payload) as response:
            result = await response.json()
            if result.get("janus") == "success":
                return {
                    "handle_id": handle_id,
                    "room_id": room_id,
                    "result": result
                }
            else:
                raise Exception(f"Failed to create room: {result}")
    
    async def join_room(self, room_id: int, user_id: int, display_name: str) -> Dict[str, Any]:
        """오디오 브리지 룸 참가"""
        handle_id = await self.create_handle()
        
        payload = {
            "janus": "message",
            "transaction": "join_" + str(asyncio.get_event_loop().time()),
            "body": {
                "request": "join",
                "room": room_id,
                "id": user_id,
                "display": display_name
            }
        }
        
        async with self.session.post(f"{self.janus_url}/janus/{self.session_id}/{handle_id}", json=payload) as response:
            result = await response.json()
            if result.get("janus") == "success":
                return {
                    "handle_id": handle_id,
                    "result": result
                }
            else:
                raise Exception(f"Failed to join room: {result}")
    
    async def leave_room(self, handle_id: str) -> Dict[str, Any]:
        """오디오 브리지 룸 나가기"""
        payload = {
            "janus": "message",
            "transaction": "leave_" + str(asyncio.get_event_loop().time()),
            "body": {
                "request": "leave"
            }
        }
        
        async with self.session.post(f"{self.janus_url}/janus/{self.session_id}/{handle_id}", json=payload) as response:
            result = await response.json()
            return result
    
    async def destroy_room(self, room_id: int) -> Dict[str, Any]:
        """오디오 브리지 룸 삭제"""
        handle_id = await self.create_handle()
        
        payload = {
            "janus": "message",
            "transaction": "destroy_" + str(asyncio.get_event_loop().time()),
            "body": {
                "request": "destroy",
                "room": room_id
            }
        }
        
        async with self.session.post(f"{self.janus_url}/janus/{self.session_id}/{handle_id}", json=payload) as response:
            result = await response.json()
            return result
    
    async def get_room_info(self, room_id: int) -> Dict[str, Any]:
        """룸 정보 조회"""
        handle_id = await self.create_handle()
        
        payload = {
            "janus": "message",
            "transaction": "info_" + str(asyncio.get_event_loop().time()),
            "body": {
                "request": "listparticipants",
                "room": room_id
            }
        }
        
        async with self.session.post(f"{self.janus_url}/janus/{self.session_id}/{handle_id}", json=payload) as response:
            result = await response.json()
            return result
    
    async def get_recording_info(self, room_id: int) -> Dict[str, Any]:
        """녹음 파일 정보 조회"""
        # 실제 구현에서는 Janus의 녹음 API를 사용
        return {
            "room_id": room_id,
            "recording_file": f"/recordings/room_{room_id}.wav",
            "stt_text": None  # STT 결과는 별도 처리 필요
        } 