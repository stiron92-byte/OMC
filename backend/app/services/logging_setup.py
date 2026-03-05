import logging
import uuid
import contextvars
from typing import Optional
import re

try:
    from pythonjsonlogger import jsonlogger
except Exception:
    jsonlogger = None

# Context variables
request_id_var: contextvars.ContextVar[Optional[str]] = contextvars.ContextVar("request_id", default=None)
user_code_var: contextvars.ContextVar[Optional[str]] = contextvars.ContextVar("user_code", default=None)
call_id_var: contextvars.ContextVar[Optional[str]] = contextvars.ContextVar("call_id", default=None)


class ContextFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        setattr(record, "request_id", request_id_var.get() or "-")
        setattr(record, "user_code", user_code_var.get() or "-")
        setattr(record, "call_id", call_id_var.get() or "-")
        # PII masking on message
        try:
            record.msg = sanitize_message(record.msg)
        except Exception:
            pass
        return True


def init_logging():
    logger = logging.getLogger()
    logger.setLevel(logging.INFO)
    # Clear existing handlers once
    if not any(isinstance(h, logging.StreamHandler) for h in logger.handlers):
        for h in list(logger.handlers):
            logger.removeHandler(h)
        handler = logging.StreamHandler()
        if jsonlogger:
            fmt = jsonlogger.JsonFormatter(
                "%(asctime)s %(levelname)s %(name)s %(message)s %(request_id)s %(user_code)s %(call_id)s"
            )
        else:
            fmt = logging.Formatter(
                fmt="%(asctime)s %(levelname)s %(name)s [rid=%(request_id)s u=%(user_code)s call=%(call_id)s] %(message)s"
            )
        handler.setFormatter(fmt)
        handler.addFilter(ContextFilter())
        logger.addHandler(handler)


def new_request_id() -> str:
    return uuid.uuid4().hex


def set_request_context(request_id: Optional[str] = None, user_code: Optional[str] = None):
    if request_id is None:
        request_id = new_request_id()
    request_id_var.set(request_id)
    if user_code is not None:
        user_code_var.set(user_code)


def clear_request_context():
    request_id_var.set(None)
    user_code_var.set(None)
    call_id_var.set(None)


def set_call_context(call_id: Optional[str] = None, user_code: Optional[str] = None):
    if call_id is not None:
        call_id_var.set(call_id)
    if user_code is not None:
        user_code_var.set(user_code)


def clear_call_context():
    call_id_var.set(None)


_TOKEN_PATTERNS = [
    re.compile(r"(Authorization:\s*Bearer\s+)([A-Za-z0-9\-\._]+)", re.IGNORECASE),
    re.compile(r"(\"?token\"?\s*:\s*\")([^\"]+)(\")", re.IGNORECASE),
    re.compile(r"(TURN_PASSWORD=)(\S+)", re.IGNORECASE),
    re.compile(r"(SECRET_KEY=)(\S+)", re.IGNORECASE),
]


def sanitize_message(msg):
    """Mask common sensitive tokens in log messages."""
    if not isinstance(msg, str):
        try:
            msg = str(msg)
        except Exception:
            return msg
    out = msg
    for pat in _TOKEN_PATTERNS:
        out = pat.sub(r"\1[MASKED]\3" if pat.groups >= 3 else r"\1[MASKED]", out)
    return out

