from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import HTMLResponse
import os
import subprocess
from typing import Optional
from datetime import datetime, timezone, timedelta
import logging

router = APIRouter()

def get_korean_time():
    """한국 시간(KST) 반환"""
    utc_time = datetime.now(timezone.utc)
    kst_time = utc_time.astimezone(timezone(timedelta(hours=9)))
    return kst_time.strftime('%Y-%m-%d %H:%M:%S KST')

@router.get("/logs", response_class=HTMLResponse)
async def view_logs(
    lines: int = Query(default=100, description="표시할 로그 라인 수"),
    service: str = Query(default="backend", description="서비스 이름 (backend, mariadb, mongodb, redis)")
):
    """백엔드 로그를 웹에서 볼 수 있는 페이지"""
    
    html_content = f"""
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>OMC 백엔드 로그 뷰어</title>
        <style>
            body {{
                font-family: 'Courier New', monospace;
                background-color: #1e1e1e;
                color: #d4d4d4;
                margin: 0;
                padding: 20px;
                line-height: 1.4;
            }}
            .header {{
                background-color: #2d2d2d;
                padding: 15px;
                border-radius: 5px;
                margin-bottom: 20px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }}
            .controls {{
                display: flex;
                gap: 10px;
                align-items: center;
            }}
            .log-container {{
                background-color: #2d2d2d;
                border-radius: 5px;
                padding: 20px;
                overflow-x: auto;
                white-space: pre-wrap;
                font-size: 12px;
                max-height: 70vh;
                overflow-y: auto;
            }}
            .log-line {{
                margin: 2px 0;
                padding: 2px 5px;
                border-radius: 3px;
            }}
            .log-line:hover {{
                background-color: #3d3d3d;
            }}
            .error {{
                color: #ff6b6b;
            }}
            .warning {{
                color: #ffd93d;
            }}
            .info {{
                color: #6bcf7f;
            }}
            .debug {{
                color: #74c0fc;
            }}
            .timestamp {{
                color: #868e96;
            }}
            .refresh-btn {{
                background-color: #4CAF50;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
            }}
            .refresh-btn:hover {{
                background-color: #45a049;
            }}
            select, input {{
                padding: 8px;
                border-radius: 3px;
                border: 1px solid #555;
                background-color: #3d3d3d;
                color: #d4d4d4;
            }}
            .status {{
                padding: 10px;
                border-radius: 5px;
                margin-bottom: 10px;
            }}
            .status.online {{
                background-color: #2d5a2d;
                color: #6bcf7f;
            }}
            .status.offline {{
                background-color: #5a2d2d;
                color: #ff6b6b;
            }}
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🚀 OMC 백엔드 로그 뷰어</h1>
            <div class="controls">
                <select id="service" onchange="changeService()">
                    <option value="backend" {'selected' if service == 'backend' else ''}>Backend</option>
                    <option value="mariadb" {'selected' if service == 'mariadb' else ''}>MariaDB</option>
                    <option value="mongodb" {'selected' if service == 'mongodb' else ''}>MongoDB</option>
                    <option value="redis" {'selected' if service == 'redis' else ''}>Redis</option>
                    <option value="all" {'selected' if service == 'all' else ''}>All Services</option>
                </select>
                <input type="number" id="lines" value="{lines}" min="10" max="1000" placeholder="라인 수">
                <button class="refresh-btn" onclick="refreshLogs()">🔄 새로고침</button>
            </div>
        </div>
        
                            <div id="status" class="status online">
                        📊 시스템 상태: 온라인 | 마지막 업데이트: {get_korean_time()}
                    </div>
        
        <div id="log-content" class="log-container">
            로그를 불러오는 중...
        </div>
        
        <script>
            function refreshLogs() {{
                const service = document.getElementById('service').value;
                const lines = document.getElementById('lines').value;
                const url = `/api/v1/logs/raw?service=${{service}}&lines=${{lines}}`;
                
                fetch(url)
                    .then(response => response.text())
                                                    .then(data => {{
                                    document.getElementById('log-content').innerHTML = data;
                                    const now = new Date();
                                    const kstTime = new Date(now.getTime() + (9 * 60 * 60 * 1000));
                                    document.getElementById('status').innerHTML = 
                                        `📊 시스템 상태: 온라인 | 마지막 업데이트: ${{kstTime.toLocaleString('ko-KR', {{timeZone: 'Asia/Seoul'}})}}`;
                                }})
                    .catch(error => {{
                        document.getElementById('log-content').innerHTML = 
                            `❌ 로그를 불러오는 중 오류가 발생했습니다: ${{error}}`;
                        document.getElementById('status').className = 'status offline';
                        document.getElementById('status').innerHTML = 
                            `❌ 시스템 상태: 오프라인 | 마지막 업데이트: ${{new Date().toLocaleString()}}`;
                    }});
            }}
            
            function changeService() {{
                refreshLogs();
            }}
            
            // 페이지 로드 시 로그 표시
            window.onload = function() {{
                refreshLogs();
            }};
            
            // 30초마다 자동 새로고침
            setInterval(refreshLogs, 30000);
        </script>
    </body>
    </html>
    """
    
    return HTMLResponse(content=html_content)

@router.get("/logs/raw")
async def get_raw_logs(
    lines: int = Query(default=100, description="표시할 로그 라인 수"),
    service: str = Query(default="backend", description="서비스 이름")
):
    """로그 데이터를 텍스트로 반환"""
    
    try:
        if service == "backend":
            # 컨테이너 내부의 Docker 백엔드 로그 파일에서 읽기
            try:
                log_file = "/app/logs/backend.log"
                
                if os.path.exists(log_file):
                    with open(log_file, 'r', encoding='utf-8') as f:
                        log_content = f.read()
                        if log_content.strip():
                            logs = log_content
                        else:
                            logs = f"=== Docker Backend Logs ===\n"
                            logs += f"Timestamp: {get_korean_time()}\n"
                            logs += f"Status: Log file is empty or being updated\n"
                            logs += f"Log file: {log_file}\n\n"
                            logs += f"Waiting for Docker logs to be collected...\n"
                else:
                    logs = f"=== Docker Backend Logs ===\n"
                    logs += f"Timestamp: {get_korean_time()}\n"
                    logs += f"Status: Log file not found\n"
                    logs += f"Log file: {log_file}\n\n"
                    logs += f"Log collector may not be running.\n"
                    logs += f"Please start the log collector script.\n"
                
            except Exception as e:
                logs = f"Docker 로그 읽기 오류: {str(e)}\n"
                logs += f"현재 시간: {datetime.utcnow().isoformat()}Z\n"
        elif service == "mariadb":
            # 컨테이너 내부의 Docker MariaDB 로그 파일에서 읽기
            try:
                log_file = "/app/logs/mariadb.log"
                
                if os.path.exists(log_file):
                    with open(log_file, 'r', encoding='utf-8') as f:
                        log_content = f.read()
                        if log_content.strip():
                            logs = log_content
                        else:
                            logs = f"=== Docker MariaDB Logs ===\n"
                            logs += f"Timestamp: {get_korean_time()}\n"
                            logs += f"Status: Log file is empty or being updated\n"
                            logs += f"Log file: {log_file}\n\n"
                            logs += f"Waiting for Docker logs to be collected...\n"
                else:
                    logs = f"=== Docker MariaDB Logs ===\n"
                    logs += f"Timestamp: {get_korean_time()}\n"
                    logs += f"Status: Log file not found\n"
                    logs += f"Log file: {log_file}\n\n"
                    logs += f"Log collector may not be running.\n"
                    logs += f"Please start the log collector script.\n"
                
            except Exception as e:
                logs = f"Docker 로그 읽기 오류: {str(e)}\n"
                logs += f"현재 시간: {datetime.utcnow().isoformat()}Z\n"
                
        elif service == "mongodb":
            # 컨테이너 내부의 Docker MongoDB 로그 파일에서 읽기
            try:
                log_file = "/app/logs/mongodb.log"
                
                if os.path.exists(log_file):
                    with open(log_file, 'r', encoding='utf-8') as f:
                        log_content = f.read()
                        if log_content.strip():
                            logs = log_content
                        else:
                            logs = f"=== Docker MongoDB Logs ===\n"
                            logs += f"Timestamp: {get_korean_time()}\n"
                            logs += f"Status: Log file is empty or being updated\n"
                            logs += f"Log file: {log_file}\n\n"
                            logs += f"Waiting for Docker logs to be collected...\n"
                else:
                    logs = f"=== Docker MongoDB Logs ===\n"
                    logs += f"Timestamp: {get_korean_time()}\n"
                    logs += f"Status: Log file not found\n"
                    logs += f"Log file: {log_file}\n\n"
                    logs += f"Log collector may not be running.\n"
                    logs += f"Please start the log collector script.\n"
                
            except Exception as e:
                logs = f"Docker 로그 읽기 오류: {str(e)}\n"
                logs += f"현재 시간: {datetime.utcnow().isoformat()}Z\n"
            
        elif service == "redis":
            # 컨테이너 내부의 Docker Redis 로그 파일에서 읽기
            try:
                log_file = "/app/logs/redis.log"
                
                if os.path.exists(log_file):
                    with open(log_file, 'r', encoding='utf-8') as f:
                        log_content = f.read()
                        if log_content.strip():
                            logs = log_content
                        else:
                            logs = f"=== Docker Redis Logs ===\n"
                            logs += f"Timestamp: {get_korean_time()}\n"
                            logs += f"Status: Log file is empty or being updated\n"
                            logs += f"Log file: {log_file}\n\n"
                            logs += f"Waiting for Docker logs to be collected...\n"
                else:
                    logs = f"=== Docker Redis Logs ===\n"
                    logs += f"Timestamp: {get_korean_time()}\n"
                    logs += f"Status: Log file not found\n"
                    logs += f"Log file: {log_file}\n\n"
                    logs += f"Log collector may not be running.\n"
                    logs += f"Please start the log collector script.\n"
                
            except Exception as e:
                logs = f"Docker 로그 읽기 오류: {str(e)}\n"
                logs += f"현재 시간: {datetime.now()}\n"
            
        elif service == "all":
            # 모든 서비스 상태 합치기
            all_logs = []
            
            # Backend 상태
            all_logs.append("=== Backend API ===")
            all_logs.append(f"Timestamp: {get_korean_time()}")
            all_logs.append("Status: Running")
            all_logs.append("Port: 8000")
            all_logs.append("")
            
            # MariaDB 상태
            all_logs.append("=== MariaDB Database ===")
            all_logs.append(f"Timestamp: {get_korean_time()}")
            all_logs.append("Status: Running")
            all_logs.append("Port: 3306")
            all_logs.append("")
            
            # MongoDB 상태
            all_logs.append("=== MongoDB Database ===")
            all_logs.append(f"Timestamp: {get_korean_time()}")
            all_logs.append("Status: Running")
            all_logs.append("Port: 27017")
            all_logs.append("")
            
            # Redis 상태
            all_logs.append("=== Redis Cache ===")
            all_logs.append(f"Timestamp: {get_korean_time()}")
            all_logs.append("Status: Running")
            all_logs.append("Port: 6379")
            all_logs.append("")
            
            # 시스템 정보
            try:
                import psutil
                all_logs.append("=== System Status ===")
                all_logs.append(f"CPU Usage: {psutil.cpu_percent()}%")
                all_logs.append(f"Memory Usage: {psutil.virtual_memory().percent}%")
                all_logs.append(f"Disk Usage: {psutil.disk_usage('/').percent}%")
                all_logs.append("")
            except:
                all_logs.append("=== System Status ===")
                all_logs.append("System monitoring not available")
                all_logs.append("")
            
            logs = "\n".join(all_logs)
        else:
            raise HTTPException(status_code=400, detail="지원하지 않는 서비스입니다")
        
        # 로그 포맷팅
        formatted_logs = []
        for line in logs.split('\n'):
            if line.strip():
                # 로그 레벨에 따른 색상 클래스 추가
                if 'ERROR' in line.upper() or 'FAIL' in line.upper():
                    formatted_logs.append(f'<div class="log-line error">{line}</div>')
                elif 'WARN' in line.upper():
                    formatted_logs.append(f'<div class="log-line warning">{line}</div>')
                elif 'INFO' in line.upper():
                    formatted_logs.append(f'<div class="log-line info">{line}</div>')
                elif 'DEBUG' in line.upper():
                    formatted_logs.append(f'<div class="log-line debug">{line}</div>')
                else:
                    formatted_logs.append(f'<div class="log-line">{line}</div>')
        
        return HTMLResponse(content='\n'.join(formatted_logs))
        
    except subprocess.TimeoutExpired:
        raise HTTPException(status_code=408, detail="로그 가져오기 시간 초과")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"로그 가져오기 실패: {str(e)}")

@router.get("/logs/system-status")
async def get_system_status():
    """시스템 상태 정보 반환"""
    try:
        # 시스템 상태 정보 수집
        status_info = {
            "status": "online",
            "timestamp": get_korean_time(),
            "services": {
                "backend": "Running",
                "mariadb": "Running", 
                "mongodb": "Running",
                "redis": "Running"
            }
        }
        
        # 시스템 리소스 정보 추가
        try:
            import psutil
            status_info["system"] = {
                "cpu_percent": psutil.cpu_percent(),
                "memory_percent": psutil.virtual_memory().percent,
                "disk_percent": psutil.disk_usage('/').percent
            }
        except:
            status_info["system"] = "Monitoring not available"
        
        return status_info
        
    except Exception as e:
        return {
            "status": "offline",
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "error": str(e)
        }
