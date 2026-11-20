# SondaHub Fleet API notes

Verified on 2026-11-20 against:

- Docs: https://sondahub.com/apis/fleet/
- OpenAPI index: https://api.sondahub.com/v1/fleet/openapi.json
- Live responses from `https://api.sondahub.com/v1/fleet`

This file records only behavior checked against the docs and sample HTTP/WebSocket responses. The dataset is simulated. It is not a feed from physical devices.

## Base URL and session

| Item | Value |
|---|---|
| REST base | `https://api.sondahub.com/v1/fleet` |
| Auth | None. CORS is open. No API key. |
| Write session | Successful writes return `X-Sondahub-Session`. Send that header on later requests so creates/updates/deletes stay visible. Without it, the server returns the seed dataset. |
| Persistence | The server does not keep writes globally. The token is the only persistence. |

## List envelope

Every collection returns:

```json
{ "data": [], "meta": { "page": 1, "limit": 20, "total": 0, "pages": 0 } }
```

Headers observed on `GET /sites?limit=1`: `X-Total-Count`, `X-Page`, `X-Pages`, `Link` (`next`, `first`, `last`), `ETag`, `Access-Control-Allow-Origin: *`.

### Query options (every collection and nested list)

| Option | Notes |
|---|---|
| `page`, `limit` | Page is 1-based. `limit` is 1–200, default 20. `offset` also works. |
| `sort` | Comma-separated fields. Prefix `-` for descending. Default sort is `id`. |
| `field=value` | Equality. `null` matches missing values. |
| `_ne`, `_gt`, `_gte`, `_lt`, `_lte` | Comparisons. |
| `_like` | Case-insensitive contains. |
| `_in` | Comma-separated values. |
| `_null` | `true` missing, `false` present. |
| `a.b=value` | Dotted path inside a JSON field. |
| `q` | Search across text fields. |
| `fields` | Sparse fieldset. |
| `expand` | Embed relations. |
| `paging=cursor`, `cursor` | Cursor mode adds `has_more`, `next_cursor`, `prev_cursor`. Not used by this app. |

An unknown filter field returns HTTP 400:

```json
{ "error": { "code": "unknown_filter", "message": "\"notafield\" is not a field of sites. Fields: ..." } }
```

## Errors

| Status | When | Body |
|---|---|---|
| 400 | Bad query (unknown field) | `error.code`, `error.message` |
| 404 | Missing id | `{ "error": { "code": "not_found", "message": "site 99999 does not exist." } }` |
| 422 | Invalid write | `{ "error": { "code": "validation_failed", "message": "...", "details": [{ "field", "message" }] } }` |
| 405 | Verb not allowed | `Allow` header (documented, not re-tested) |

## Resources

Seed sizes observed via `meta.total`: sites 40, devices 500, readings 4908, alerts 500, commands 300.

Shared read-only fields: `id` (int), `created_at`, `updated_at` (ISO 8601 UTC).

### Sites — `/sites`

| Field | Type | Notes |
|---|---|---|
| `code` | string | required |
| `name` | string | required |
| `kind` | enum | `warehouse` `office` `plant` `store` `datacenter` `farm` `clinic` `depot` |
| `address` | object | `line1`, `city`, `region`, `postal_code`, `country` |
| `timezone` | string | |
| `lat`, `lon` | float | |
| `device_count` | int | read-only |
| `status` | enum | `active` `maintenance` `decommissioned` |

Relations: `devices`. `GET /sites/{id}/devices` is a paged list. `?expand=devices` embeds them.

Writes: `POST`, `PATCH`, `PUT`, `DELETE`. `DELETE` returns 200 with the removed record.

### Devices — `/devices`

| Field | Type | Notes |
|---|---|---|
| `serial` | string | required, unique |
| `name` | string | |
| `type` | enum | `thermostat` `power_meter` `air_quality` `water_meter` `gateway` `door_sensor` `vibration` `gps_tracker` |
| `model` | string | |
| `site_id` | int | required, points at sites |
| `firmware` | string | |
| `status` | enum | `online` `offline` `degraded` `provisioning` `retired` |
| `battery_pct` | int \| null | 0–100, null for mains-powered |
| `rssi_dbm` | int | |
| `ip`, `mac` | string | |
| `tags` | string[] | |
| `config` | object | `report_interval_s`, optional `thresholds` |
| `installed_at`, `last_seen_at` | datetime | |

Relations: `site`, `readings`, `alerts`. Nested: `/devices/{id}/site`, `/devices/{id}/readings`, `/devices/{id}/alerts`.

Status totals can be read from `meta.total` with `?status=online&limit=1` (and the other statuses). That avoids downloading all 500 rows.

### Readings — `/readings`

| Field | Type | Notes |
|---|---|---|
| `device_id` | int | required |
| `recorded_at` | datetime | required |
| `metrics` | object | keys depend on device type; values are numbers or booleans |
| `quality` | enum | `good` `estimated` `suspect` |

Relation: `device` via `?expand=device` or `/readings/{id}/device`.

Metric keys seen in samples:

| Device type | Numeric metric keys |
|---|---|
| thermostat | `temperature`, `humidity`, `setpoint` |
| power_meter | documented: `voltage`, `current`, `power_kw`, `energy_kwh` |
| water_meter | `flow_lpm`, `pressure_bar`, `total_liters` |
| gateway | `cpu_pct`, `mem_pct`, `uptime_s`, `rssi_dbm` |
| vibration | `rms_mm_s`, `peak_g`, `temperature` |
| gps_tracker | `lat`, `lon`, `speed_kmh`, `battery_pct` |

The UI derives chart metrics from numeric keys on the returned readings. It does not assume a key exists for a device until the payload contains it.

Time filters use `recorded_at_gte` and `recorded_at_lte`.

### Alerts — `/alerts`

| Field | Type | Notes |
|---|---|---|
| `device_id` | int | required |
| `site_id` | int | optional |
| `severity` | enum | `info` `warning` `critical` |
| `kind` | enum | `offline` `low_battery` `threshold` `tamper` `firmware` `weak_signal` |
| `message` | string | |
| `status` | enum | `open` `acknowledged` `resolved` `muted` |
| `opened_at`, `acknowledged_at`, `resolved_at` | datetime \| null | |
| `acknowledged_by` | string \| null | |

Docs: acknowledge with `PATCH { "status": "acknowledged" }`. Patching to `acknowledged` or `resolved` stamps the matching timestamp.

Relations: `device`, `site`. Nested `/alerts/{id}/device` and `/alerts/{id}/site`.

### Commands — `/commands`

| Field | Type | Notes |
|---|---|---|
| `device_id` | int | required |
| `action` | enum | `reboot` `set_config` `report_now` `update_firmware` `identify` |
| `params` | object \| null | |
| `status` | enum | `queued` `sent` `acked` `failed` `expired` |
| `issued_by` | string | |
| `sent_at`, `acked_at` | datetime \| null | |
| `result` | object \| null | sample: `{ "ok": true, "took_ms": 370 }` |

`POST` answers `acked` with `result` when the device is online, otherwise `queued`. There is no later status transition stored for a new command; the create response is the acknowledgement.

Params observed on seed records:

| Action | `params` |
|---|---|
| `set_config` | `{ "report_interval_s": number }` |
| `update_firmware` | `{ "version": string }` |
| `reboot`, `report_now`, `identify` | `null` in samples |

Relation: `device`.

## Realtime

WebSocket: `wss://api.sondahub.com/v1/fleet/ws?topics=telemetry,alerts,devices`

SSE alternative (not used): `https://api.sondahub.com/v1/fleet/events?topics=...`

The stream is generated per connection. It is not a shared bus. SSE documents `retry: 3000`.

Client messages documented:

| Send | Server |
|---|---|
| `{ "type": "subscribe", "topics": ["telemetry"] }` | narrows the stream |
| `{ "type": "ping" }` | `{ "type": "pong" }` |
| anything else | echoed as `{ "type": "echo" }` |

Hello frame (captured):

```json
{
  "type": "hello",
  "api": "fleet",
  "topics": ["telemetry", "devices", "alerts"],
  "subscribed": ["telemetry", "alerts", "devices"],
  "tick_ms": 1000
}
```

Event frame:

```json
{ "type": "event", "topic": "telemetry|alerts|devices", "api": "fleet", "ts": "ISO-8601", "data": {} }
```

Captured `telemetry` data:

```json
{
  "device_id": 17,
  "serial": "TH200-BFW7YN",
  "type": "thermostat",
  "site": "DEN-02",
  "recorded_at": "2026-11-20T05:05:48.435Z",
  "metrics": { "temperature": 25.8, "humidity": 52, "setpoint": 20 },
  "quality": "good"
}
```

Captured `devices` data:

```json
{
  "device_id": 360,
  "serial": "DS1-3J9UV9",
  "status": "online",
  "previous": "degraded",
  "rssi_dbm": -83
}
```

Captured `alerts` data (no alert id):

```json
{
  "device_id": 228,
  "serial": "VB2-6KGAMW",
  "kind": "threshold",
  "severity": "warning",
  "status": "open",
  "message": "VB2-6KGAMW threshold"
}
```

Topics and cadence from the docs: `telemetry` about every 2s, `alerts` about every 15s, `devices` about every 10s. Several telemetry events can share one timestamp.

Because live alert events have no `id`, the UI links to `/alerts?device_id={device_id}` instead of an alert detail route.

### Behavior still worth re-checking

- Whether a later server build adds `id` on alert events. The parser keeps `id` and `alert_id` optional and will link to `/alerts/:id` if either appears.
- Whether `muted` can be set with `PATCH` the same way as `acknowledged` and `resolved`. The UI only sends `acknowledged` and `resolved`, which the docs describe.
- Cursor pagination. The app uses `page`/`limit` only.
- Rate limits and chaos mode. Not enabled.

## What this app calls

REST only, plus the WebSocket above. GraphQL, OData, gRPC, SOAP, MQTT, and Socket.IO are documented and unused.
