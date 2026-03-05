from prometheus_client import Counter, Gauge, Histogram

# Random call metrics
random_call_matches_created = Counter(
    "random_call_matches_created_total",
    "Number of random call matches created"
)

random_call_response_timeouts = Counter(
    "random_call_response_timeouts_total",
    "Number of response timeouts (not both joined within window)"
)

random_call_calls_completed = Counter(
    "random_call_calls_completed_total",
    "Number of calls completed by timer"
)

random_call_ws_connections = Counter(
    "random_call_ws_connections_total",
    "Number of WebSocket connections for random calls"
)

random_call_ws_idle_disconnects_total = Counter(
    "random_call_ws_idle_disconnects_total",
    "Number of random call WS connections closed due to idle timeouts"
)
random_call_waiting_users = Gauge(
    "random_call_waiting_users",
    "Current number of users waiting for random call"
)

# WS protection related metrics
random_call_ws_rate_limited_total = Counter(
    "random_call_ws_rate_limited_total",
    "Number of WS messages rate-limited in random call"
)

random_call_ws_message_dropped_total = Counter(
    "random_call_ws_message_dropped_total",
    "Number of WS messages dropped (validation/size) in random call"
)

# Histograms for timings
random_call_wait_time_seconds = Histogram(
    "random_call_wait_time_seconds",
    "Time users spent waiting in random call queue (seconds)",
    buckets=(0.5, 1, 2, 5, 10, 30, 60, 120, 300, 600)
)

random_call_connect_time_seconds = Histogram(
    "random_call_connect_time_seconds",
    "Time from session creation to both users connected (seconds)",
    buckets=(1, 2, 5, 10, 30, 60, 120, 300)
)

random_call_call_duration_seconds = Histogram(
    "random_call_call_duration_seconds",
    "Actual random call duration (seconds)",
    buckets=(30, 60, 120, 180, 240, 300, 600, 900)
)


