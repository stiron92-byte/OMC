from fastapi import HTTPException, status
from app.database import get_redis


async def enforce_rate_limit(key: str, max_requests: int, window_seconds: int) -> None:
    """Simple Redis-based rate limit. Raises 429 if limit exceeded.
    Key space example: rl:user:{user_code}:start-matching or rl:ip:{ip}:ws
    """
    redis = await get_redis()
    count = await redis.incr(key)
    # Set window TTL only for the first hit in the window
    if count == 1:
        await redis.expire(key, window_seconds)
    if count > max_requests:
        ttl = await redis.ttl(key)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Rate limit exceeded. Retry after {max(ttl, 0)}s"
        )


