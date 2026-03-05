import asyncio
import json
import logging
from datetime import datetime
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
import base64

from app.database import SessionLocal
from app.services.circuit_breaker import circuit_breaker
from app.models.call_sessions import CallSession

# Google Cloud Speech-to-Text (실제 환경에서는 설치 필요)
try:
    from google.cloud import speech
    from google.api_core import exceptions as gcp_exceptions
    GOOGLE_STT_AVAILABLE = True
except ImportError:
    GOOGLE_STT_AVAILABLE = False
    speech = None
    gcp_exceptions = None

logger = logging.getLogger(__name__)

class RealtimeSTTService:
    def __init__(self):
        self.active_streams: Dict[str, Dict[str, Any]] = {}
        self.stt_client = None
        self._initialize_stt_client()
        
    def _initialize_stt_client(self):
        """STT 클라이언트 초기화"""
        if GOOGLE_STT_AVAILABLE:
            try:
                self.stt_client = speech.SpeechClient()
                logger.info("Google Cloud Speech-to-Text client initialized")
            except Exception as e:
                logger.error(f"Failed to initialize STT client: {e}")
                self.stt_client = None
        else:
            logger.warning("Google Cloud Speech-to-Text not available. Install google-cloud-speech package.")
    
    async def start_stt_stream(self, call_id: str, session_data: Dict[str, Any]):
        """STT 스트리밍 시작"""
        if not self.stt_client:
            logger.error("STT client not available")
            return False
        
        try:
            # STT 설정
            config = speech.RecognitionConfig(
                encoding=speech.RecognitionConfig.AudioEncoding.LINEAR16,
                sample_rate_hertz=16000,
                language_code="ko-KR",
                alternative_language_codes=["en-US"],  # 영어도 지원
                enable_automatic_punctuation=True,
                enable_word_time_offsets=True,
                enable_speaker_diarization=True,
                diarization_speaker_count=2,  # 2명 화자
                use_enhanced=True,
                model="latest_long"  # 긴 오디오에 최적화
            )
            
            streaming_config = speech.StreamingRecognitionConfig(
                config=config,
                interim_results=True,
                single_utterance=False
            )
            
            # 스트림 정보 저장
            self.active_streams[call_id] = {
                "config": streaming_config,
                "transcript": [],
                "start_time": datetime.utcnow(),
                "user1_code": session_data.get("user1_code"),
                "user2_code": session_data.get("user2_code"),
                "is_active": True,
                "total_words": 0,
                "processing_queue": asyncio.Queue()
            }
            
            # 백그라운드 처리 태스크 시작
            asyncio.create_task(self._process_audio_queue(call_id))
            
            logger.info(f"Started STT stream for call {call_id}")
            return True
            
        except Exception as e:
            logger.error(f"Error starting STT stream for call {call_id}: {e}")
            return False
    
    async def stop_stt_stream(self, call_id: str):
        """STT 스트리밍 중지"""
        if call_id in self.active_streams:
            try:
                self.active_streams[call_id]["is_active"] = False
                
                # 최종 트랜스크립트 저장
                await self._save_final_transcript(call_id)
                
                # 스트림 정보 제거
                del self.active_streams[call_id]
                
                logger.info(f"Stopped STT stream for call {call_id}")
                
            except Exception as e:
                logger.error(f"Error stopping STT stream for call {call_id}: {e}")
    
    @circuit_breaker(name="stt_processing", failure_threshold=5, timeout=30)
    async def process_audio_chunk(self, call_id: str, audio_data: bytes, speaker: str):
        """오디오 청크 처리 및 STT 변환"""
        if call_id not in self.active_streams:
            logger.warning(f"No active STT stream for call {call_id}")
            return
        
        if not self.active_streams[call_id]["is_active"]:
            return
        
        try:
            # 오디오 데이터를 큐에 추가
            await self.active_streams[call_id]["processing_queue"].put({
                "audio_data": audio_data,
                "speaker": speaker,
                "timestamp": datetime.utcnow()
            })
            
        except Exception as e:
            logger.error(f"Error processing audio chunk for call {call_id}: {e}")
    
    async def _process_audio_queue(self, call_id: str):
        """오디오 큐 백그라운드 처리"""
        stream_info = self.active_streams.get(call_id)
        if not stream_info:
            return
        
        try:
            while stream_info["is_active"]:
                try:
                    # 큐에서 오디오 데이터 가져오기 (타임아웃 1초)
                    audio_item = await asyncio.wait_for(
                        stream_info["processing_queue"].get(), 
                        timeout=1.0
                    )
                    
                    # STT 처리
                    await self._perform_stt_recognition(call_id, audio_item)
                    
                except asyncio.TimeoutError:
                    # 타임아웃은 정상 - 계속 진행
                    continue
                except Exception as e:
                    logger.error(f"Error in audio queue processing for {call_id}: {e}")
                    await asyncio.sleep(0.1)
                    
        except Exception as e:
            logger.error(f"Error in audio queue loop for {call_id}: {e}")
        finally:
            logger.info(f"Audio queue processing ended for {call_id}")
    
    async def _perform_stt_recognition(self, call_id: str, audio_item: Dict[str, Any]):
        """실제 STT 인식 수행"""
        try:
            if not self.stt_client:
                return
            
            stream_info = self.active_streams[call_id]
            audio_data = audio_item["audio_data"]
            speaker = audio_item["speaker"]
            timestamp = audio_item["timestamp"]
            
            # 오디오 데이터 인코딩 (필요시)
            if isinstance(audio_data, str):
                audio_data = base64.b64decode(audio_data)
            
            # STT 요청 생성
            request = speech.StreamingRecognizeRequest(audio_content=audio_data)
            
            # 스트리밍 인식 수행 (실제로는 더 복잡한 스트림 관리 필요)
            # 여기서는 단순화된 버전
            requests = [speech.StreamingRecognizeRequest(audio_content=audio_data)]
            
            # 비동기 STT 처리
            responses = self.stt_client.streaming_recognize(
                config=stream_info["config"],
                requests=iter(requests)
            )
            
            for response in responses:
                if not stream_info["is_active"]:
                    break
                
                for result in response.results:
                    if result.is_final:
                        transcript_text = result.alternatives[0].transcript
                        confidence = result.alternatives[0].confidence
                        
                        # 트랜스크립트 엔트리 생성
                        transcript_entry = {
                            "timestamp": timestamp.isoformat(),
                            "speaker": speaker,
                            "text": transcript_text,
                            "confidence": confidence,
                            "words": len(transcript_text.split())
                        }
                        
                        # 스트림에 추가
                        stream_info["transcript"].append(transcript_entry)
                        stream_info["total_words"] += transcript_entry["words"]
                        
                        # 실시간 DB 저장
                        await self._save_transcript_realtime(call_id, transcript_entry)
                        
                        logger.debug(f"STT result for {call_id}: {transcript_text[:50]}...")
                        
        except gcp_exceptions.GoogleAPICallError as e:
            logger.error(f"Google API error in STT for {call_id}: {e}")
        except Exception as e:
            logger.error(f"Error in STT recognition for {call_id}: {e}")
    
    async def _save_transcript_realtime(self, call_id: str, transcript_entry: Dict[str, Any]):
        """실시간 트랜스크립트 저장"""
        db = SessionLocal()
        try:
            # call_sessions 테이블의 stt_text 필드에 추가
            call_session = db.query(CallSession).filter(
                CallSession.session_id == call_id
            ).first()
            
            if call_session:
                # 기존 STT 텍스트에 추가
                existing_stt = call_session.stt_text or ""
                new_entry = f"[{transcript_entry['timestamp']}] {transcript_entry['speaker']}: {transcript_entry['text']}\n"
                
                call_session.stt_text = existing_stt + new_entry
                db.commit()
                
        except Exception as e:
            logger.error(f"Error saving realtime transcript for {call_id}: {e}")
        finally:
            db.close()
    
    async def _save_final_transcript(self, call_id: str):
        """최종 트랜스크립트 저장"""
        if call_id not in self.active_streams:
            return
        
        db = SessionLocal()
        try:
            stream_info = self.active_streams[call_id]
            transcript = stream_info["transcript"]
            
            if not transcript:
                logger.info(f"No transcript to save for call {call_id}")
                return
            
            # 통화 세션 업데이트
            call_session = db.query(CallSession).filter(
                CallSession.session_id == call_id
            ).first()
            
            if call_session:
                # 전체 트랜스크립트 생성
                full_transcript = ""
                for entry in transcript:
                    full_transcript += f"[{entry['timestamp']}] {entry['speaker']}: {entry['text']}\n"
                
                call_session.stt_text = full_transcript
                db.commit()
                
                # 대화 분석 시작 (백그라운드)
                asyncio.create_task(self._analyze_conversation(call_id, transcript))
                
                logger.info(f"Saved final transcript for call {call_id}: {len(transcript)} entries, {stream_info['total_words']} words")
                
        except Exception as e:
            logger.error(f"Error saving final transcript for call {call_id}: {e}")
        finally:
            db.close()
    
    async def _analyze_conversation(self, call_id: str, transcript: List[Dict[str, Any]]):
        """대화 내용 분석 (감정, 주제 등)"""
        try:
            if not transcript:
                return
            
            # 전체 텍스트 결합
            full_text = " ".join([entry["text"] for entry in transcript])
            
            # 기본 통계
            analysis_result = {
                "call_id": call_id,
                "total_duration": len(transcript),
                "total_words": sum([entry["words"] for entry in transcript]),
                "speaker_distribution": self._analyze_speaker_distribution(transcript),
                "conversation_flow": self._analyze_conversation_flow(transcript),
            "analyzed_at": datetime.utcnow().isoformat()
            }
            
            # TODO: 실제 감정 분석 및 주제 분석 API 호출
            # analysis_result["sentiment"] = await self._analyze_sentiment(full_text)
            # analysis_result["topics"] = await self._extract_topics(full_text)
            
            logger.info(f"Conversation analysis completed for {call_id}: {analysis_result}")
            
        except Exception as e:
            logger.error(f"Error analyzing conversation for {call_id}: {e}")
    
    def _analyze_speaker_distribution(self, transcript: List[Dict[str, Any]]) -> Dict[str, Any]:
        """화자별 발화 분석"""
        speaker_stats = {}
        
        for entry in transcript:
            speaker = entry["speaker"]
            if speaker not in speaker_stats:
                speaker_stats[speaker] = {
                    "total_utterances": 0,
                    "total_words": 0,
                    "total_duration": 0
                }
            
            speaker_stats[speaker]["total_utterances"] += 1
            speaker_stats[speaker]["total_words"] += entry["words"]
        
        return speaker_stats
    
    def _analyze_conversation_flow(self, transcript: List[Dict[str, Any]]) -> Dict[str, Any]:
        """대화 흐름 분석"""
        if not transcript:
            return {}
        
        # 화자 교대 패턴 분석
        speaker_changes = 0
        prev_speaker = None
        
        for entry in transcript:
            if prev_speaker and prev_speaker != entry["speaker"]:
                speaker_changes += 1
            prev_speaker = entry["speaker"]
        
        return {
            "total_exchanges": speaker_changes,
            "average_exchange_rate": speaker_changes / len(transcript) if transcript else 0,
            "conversation_balance": "balanced" if abs(len([e for e in transcript if e["speaker"] == "user1"]) - len([e for e in transcript if e["speaker"] == "user2"])) < 3 else "unbalanced"
        }
    
    def get_active_streams_status(self) -> Dict[str, Any]:
        """활성 스트림 상태 반환"""
        status = {
            "total_active": len(self.active_streams),
            "streams": {}
        }
        
        for call_id, stream_info in self.active_streams.items():
            status["streams"][call_id] = {
                "is_active": stream_info["is_active"],
                "total_entries": len(stream_info["transcript"]),
                "total_words": stream_info["total_words"],
                "start_time": stream_info["start_time"].isoformat(),
                "duration_minutes": (datetime.utcnow() - stream_info["start_time"]).total_seconds() / 60
            }
        
        return status
    
    async def get_live_transcript(self, call_id: str) -> Optional[List[Dict[str, Any]]]:
        """실시간 트랜스크립트 조회"""
        if call_id not in self.active_streams:
            return None
        
        return self.active_streams[call_id]["transcript"].copy()

# 전역 STT 서비스 인스턴스
realtime_stt_service = RealtimeSTTService() 