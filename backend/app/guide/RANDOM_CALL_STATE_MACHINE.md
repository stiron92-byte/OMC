# Random Call State Machine (Server Perspective)

## States
- QUEUED: User in waiting queue (Redis: random_call_queue / random_queue:{gender})
- MATCHED: Pair created, session stored (Redis: random_call_session:{call_id}.status=matched)
- CONNECTING: One participant joined WS
- ACTIVE: Both participants joined WS; call started
- COMPLETED: Call ended by timer (system)
- ENDED_BY_USER: Call ended manually by user
- TIMEOUT_NO_RESPONSE: Not used explicitly; represented by ENDED_BY_USER (system) after response timeout
- CANCELLED: Matching cancelled before connection

## Transitions
- QUEUED → MATCHED
  - Trigger: RandomCallService.match_random_users creates session, sets status=matched
- MATCHED → CONNECTING
  - Trigger: First participant joins WS (/webrtc/ws/random-calls/{call_id}), handler sets status=connecting
- CONNECTING → ACTIVE
  - Trigger: Second participant joins WS (both connected); handler sets status=active; schedules auto-end
- ACTIVE → COMPLETED
  - Trigger: Auto-end timer (Celery) fires at 300s; DB updated; Redis cleared; WS closed
- MATCHED/CONNECTING → ENDED_BY_USER (system)
  - Trigger: Response timeout (Celery) after 60s with <2 connected; DB updated; Redis cleared; WS closed
- ACTIVE → ENDED_BY_USER
  - Trigger: Manual end via API /random-calls/end-call/{call_id}; DB updated; Redis cleared; WS closed
- Any → CANCELLED
  - Trigger: /random-calls/cancel-matching before matched; queues/keys removed

## Sequence (Happy Path)
1) start-matching
   - Enqueue user (random_user:{user_code}); push to random_queue:{gender} and legacy list
2) match_random_users
   - Lua atomic pop (male/female) → create_random_call_session (DB+Redis status=matched)
   - Schedule response timeout (60s) via Celery
3) First WS join
   - connect_random_call; status=connecting; last_seen recorded
4) Second WS join
   - cancel response timeout; set status=active; schedule auto-end (300s)
5) Auto-end or Manual end
   - Update DB (COMPLETED or ENDED_BY_USER), clean Redis (users/janus/session), close WS

## Data Keys (Redis)
- random_call_queue (legacy list)
- random_queue:male / random_queue:female (gender queues)
- random_user:{user_code} (hash: user profile snapshot)
- random_call_session:{call_id} (hash: status, created_at, janus ids)
- random_call_janus:{call_id} (hash: janus session/handle/room)
- random_call_users:{call_id} (set: joined user_codes)
- random_call_last_seen:{call_id} (hash: user_code → epoch seconds)

## Timers
- Response timeout 60s (Celery task random_call_response_timeout)
- Call auto end 300s (Celery task random_call_auto_end)
- Housekeeping 300s (Celery beat random_call_housekeeping)


