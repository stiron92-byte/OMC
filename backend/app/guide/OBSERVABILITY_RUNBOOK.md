# Observability & Runbook (Random Call)

## Key Metrics (Prometheus)
- random_call_waiting_users (gauge)
- random_call_matches_created_total (counter)
- random_call_response_timeouts_total (counter)
- random_call_calls_completed_total (counter)
- random_call_ws_connections_total (counter)

## SLI/SLO (initial)
- Match success rate = matches_created / enqueue_attempts (target ≥ 90%)
- Response timeout rate = response_timeouts / matches_created (target ≤ 15%)
- Average connect time (matched→active) P90 ≤ 10s
- Average call duration P50 ≈ 300s (by policy), P95 ≤ 310s

## Alerts (sample rules)
```yaml
groups:
- name: random-call-alerts
  rules:
  - alert: HighResponseTimeoutRate
    expr: rate(random_call_response_timeouts_total[5m]) / clamp_min(rate(random_call_matches_created_total[5m]), 1) > 0.3
    for: 10m
    labels: { severity: warning }
    annotations:
      summary: "Random call response timeout rate high (>30%)"
  - alert: LowMatchThroughput
    expr: rate(random_call_matches_created_total[10m]) < 0.1
    for: 15m
    labels: { severity: warning }
    annotations:
      summary: "Random call match throughput low"
  - alert: BackendUnhealthy
    expr: probe_success{job="omc-backend-health"} == 0
    for: 2m
    labels: { severity: critical }
    annotations:
      summary: "Backend health endpoint failing"
```

## Dashboards (Grafana – minimum panels)
- Queue length over time (random_call_waiting_users)
- Matches/Timeouts over time (rates)
- Connect time histogram (random_call_connect_time_seconds)
- Call duration histogram (random_call_call_duration_seconds)
- WS connections over time

## Runbook
- Symptom: Timeouts spike
  - Check Redis latency/CPU, Janus reachability (/health dependencies.janus_http)
  - Inspect queue length; if growing, consider scaling backend/coturn
- Symptom: Matches drop to zero
  - Verify Lua pop script keys exist (random_queue:male/female)
  - Check Celery worker/beat up (docker ps, logs)
- Symptom: Calls not ending
  - Verify Celery schedule RANDOM_CALL_DURATION_LIMIT_SECONDS applied
  - Check worker logs for random_call_auto_end


