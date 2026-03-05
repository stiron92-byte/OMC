import logging
from app.database import get_redis

logger = logging.getLogger(__name__)


async def cleanup_random_call_resources(call_id: str) -> None:
    """Delete all Redis keys for a random call and log Janus context.
    Intended to be used by end/timeout/cancel paths.
    """
    try:
        redis_client = await get_redis()
        # Best-effort log
        try:
            janus_info = await redis_client.hgetall(f"random_call_janus:{call_id}")
            if janus_info:
                logger.info("Cleaning random call %s (janus_session_id=%s, room_id=%s)",
                            call_id,
                            (janus_info.get(b'janus_session_id') or janus_info.get('janus_session_id')),
                            (janus_info.get(b'room_id') or janus_info.get('room_id')))
        except Exception:
            pass

        await redis_client.delete(f"random_call_users:{call_id}")
        await redis_client.delete(f"random_call_janus:{call_id}")
        await redis_client.delete(f"random_call_session:{call_id}")
        await redis_client.delete(f"random_call:{call_id}")

        logger.info("Random call %s Redis keys cleaned", call_id)
    except Exception as e:
        logger.warning("Failed to cleanup random call %s: %s", call_id, e)


