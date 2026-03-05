# Monitoring Setup (Prometheus/Grafana)

## Scrape Target
- Backend metrics endpoint: `http://<backend-host>:8000/metrics`
- Health endpoint: `http://<backend-host>:8000/health`

Example Prometheus scrape config:
```yaml
scrape_configs:
- job_name: 'omc-backend'
  static_configs:
  - targets: ['backend:8000']
  metrics_path: /metrics

- job_name: 'omc-backend-health'
  metrics_path: /probe
  params:
    module: [http_2xx]
  static_configs:
  - targets:
    - http://backend:8000/health
  relabel_configs:
  - source_labels: [__address__]
    target_label: __param_target
  - source_labels: [__param_target]
    target_label: instance
  - target_label: __address__
    replacement: blackbox-exporter:9115
```

## Alert Rules
- See `prometheus_rules.yml` in this directory. Include in Prometheus config:
```yaml
rule_files:
- /etc/prometheus/omc/prometheus_rules.yml
```

## Grafana
Create a dashboard with:
- Queue length (random_call_waiting_users)
- Matches/Timeouts (rates over 5m/15m)
- Connect time histogram (random_call_connect_time_seconds)
- Call duration histogram (random_call_call_duration_seconds)
- WS connections count (random_call_ws_connections_total)

Provided dashboard JSON:
- Import `monitoring/grafana_dashboards/random_call.json` into Grafana (Dashboards → Import).


