import {
  AuditOutlined,
  CheckCircleOutlined,
  CloseOutlined,
  DownloadOutlined,
  LinkOutlined,
  SafetyCertificateOutlined,
  SecurityScanOutlined,
} from '@ant-design/icons'
import { Button, Input, Modal, Select, Table, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useState } from 'react'
import { MetricCard } from '@/components/MetricCard'
import { PageHeader } from '@/components/PageHeader'

// ─── Types ───────────────────────────────────────────────────────────────────

type Severity = 'INFO' | 'WARN' | 'CRITICAL'
type EventStatus = 'SUCCESS' | 'BLOCKED' | 'ROLLBACK'

interface AuditEvent {
  key: string
  eventId: string
  timestamp: string
  timeAgo: string
  actor: string
  actorRole: string
  actorIp: string
  action: string
  actionDesc: string
  resource: string
  resourceDetail: string
  authLevel: string
  hash: string
  severity: Severity
  category: string
  status: EventStatus
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const AUDIT_EVENTS: AuditEvent[] = [
  {
    key: '1',
    eventId: 'EVT-904812',
    timestamp: '2025-05-18 14:32:08.419',
    timeAgo: '12s ago',
    actor: 'Alex Chen',
    actorRole: 'Lead SRE',
    actorIp: '194.26.29.112 (Frankfurt VPN)',
    action: 'OTA_ROLLOUT: CANARY_RING_PROMOTE',
    actionDesc: 'Promoted v3.12.4 to Tier-1 Core Nodes',
    resource: 'Cluster: EU-CENTRAL-ORCH-02',
    resourceDetail: 'Fleet: 1,240 Gateways',
    authLevel: 'Dual-Key Signed',
    hash: '0x9a8f...b412',
    severity: 'INFO',
    category: 'Firmware & OTA',
    status: 'SUCCESS',
  },
  {
    key: '2',
    eventId: 'EVT-904811',
    timestamp: '2025-05-18 14:18:41.002',
    timeAgo: '14m ago',
    actor: 'David Miller',
    actorRole: 'SecOps',
    actorIp: '78.141.201.88 (SecOps London)',
    action: 'CMD_EXEC: DIAG_DEEP_PROBE',
    actionDesc: 'Kernel eBPF trace packet capture requested',
    resource: 'Gateway-014 [Cold Storage B]',
    resourceDetail: 'Device ID: GW-DE-014-B',
    authLevel: 'Tier 2 SRE',
    hash: '0x44d1...8e01',
    severity: 'WARN',
    category: 'Command Dispatch',
    status: 'SUCCESS',
  },
  {
    key: '3',
    eventId: 'EVT-904810',
    timestamp: '2025-05-18 13:59:12.784',
    timeAgo: '33m ago',
    actor: 'Auto-Runbook',
    actorRole: 'BOT',
    actorIp: 'Internal k8s agent daemon',
    action: 'POLICY_UPDATE: SRE_GUARDRAILS',
    actionDesc: 'Attempted thermal limiter override bypass',
    resource: 'Substation Array: TX-AUSTIN-04',
    resourceDetail: 'Power Inverters (18 units)',
    authLevel: 'Automated Bot',
    hash: '0x13c7...9fa4',
    severity: 'CRITICAL',
    category: 'Policy Change',
    status: 'BLOCKED',
  },
  {
    key: '4',
    eventId: 'EVT-904809',
    timestamp: '2025-05-18 12:44:03.110',
    timeAgo: '1h 48m ago',
    actor: 'Alex Chen',
    actorRole: 'Lead SRE',
    actorIp: '194.26.29.112 (Frankfurt VPN)',
    action: 'AUTH: WEBAUTHN_SUPERVISOR_SIGN',
    actionDesc: 'Mutual second-factor signature for Root Shell',
    resource: 'Bastion: SEC-SSH-GW-01',
    resourceDetail: 'Policy: SOC2-CC6.8-BreakGlass',
    authLevel: 'Tier 1 Root',
    hash: '0xbb50...a721',
    severity: 'WARN',
    category: 'Auth Events',
    status: 'SUCCESS',
  },
  {
    key: '5',
    eventId: 'EVT-904808',
    timestamp: '2025-05-18 10:15:22.500',
    timeAgo: '4h 17m ago',
    actor: 'System Daemon',
    actorRole: 'k8s-operator',
    actorIp: '127.0.0.1 (Local Orchestrator)',
    action: 'CERT_ROTATION: TLS_MUTUAL_AGENT',
    actionDesc: 'Automated 90-day x509 leaf certificate renewal',
    resource: 'PKI: Root Intermediate CA #3',
    resourceDetail: 'Vault: HashiCorp HSM-01',
    authLevel: 'System Daemon',
    hash: '0x62e8...ef09',
    severity: 'INFO',
    category: 'Config Change',
    status: 'SUCCESS',
  },
  {
    key: '6',
    eventId: 'EVT-904807',
    timestamp: '2025-05-18 08:04:19.891',
    timeAgo: '6h 28m ago',
    actor: 'Alex Chen',
    actorRole: 'Lead SRE',
    actorIp: '194.26.29.112 (Frankfurt VPN)',
    action: 'ROLLBACK_EXEC: TELEMETRY_RATE_CAP',
    actionDesc: 'Triggered fail-safe revert due to jitter delta >40ms',
    resource: 'Fleet Config Rev 9842',
    resourceDetail: 'Target: Global Mesh APs',
    authLevel: 'Tier 2 SRE',
    hash: '0x21a4...d019',
    severity: 'WARN',
    category: 'Config Change',
    status: 'ROLLBACK',
  },
  {
    key: '7',
    eventId: 'EVT-904806',
    timestamp: '2025-05-18 06:33:01.220',
    timeAgo: '7h 59m ago',
    actor: 'David Miller',
    actorRole: 'SecOps',
    actorIp: '78.141.201.88 (SecOps London)',
    action: 'POLICY_MOD: GEOFENCE_RESTRICTION',
    actionDesc: 'Added EU-GDPR geofence boundary for data residency',
    resource: 'Policy: GDPR-DATA-EU-01',
    resourceDetail: 'Scope: EU-WEST cluster',
    authLevel: 'Tier 2 SRE',
    hash: '0xc14f...7a30',
    severity: 'INFO',
    category: 'Policy Change',
    status: 'SUCCESS',
  },
  {
    key: '8',
    eventId: 'EVT-904805',
    timestamp: '2025-05-18 02:11:44.009',
    timeAgo: '12h 20m ago',
    actor: 'System Daemon',
    actorRole: 'k8s-operator',
    actorIp: '127.0.0.1 (Local Orchestrator)',
    action: 'CONFIG_PUSH: HEARTBEAT_TUNING',
    actionDesc: 'Scheduled heartbeat interval adjustment for fleet sync',
    resource: 'Fleet Config Rev 9841',
    resourceDetail: 'Target: 4,120 Edge Nodes',
    authLevel: 'System Daemon',
    hash: '0xd8b3...e502',
    severity: 'INFO',
    category: 'Config Change',
    status: 'SUCCESS',
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const SEVERITY_CONFIG: Record<Severity, { color: string; bg: string }> = {
  INFO: { color: 'var(--so-secondary, #4cd7f6)', bg: 'rgba(76,215,246,0.1)' },
  WARN: { color: 'var(--so-warning, #f6c94c)', bg: 'rgba(246,201,76,0.1)' },
  CRITICAL: { color: 'var(--so-error, #ffb4ab)', bg: 'rgba(255,180,171,0.1)' },
}

const STATUS_CONFIG: Record<EventStatus, { color: string; bg: string; label: string }> = {
  SUCCESS: { color: 'var(--so-tertiary, #4ae176)', bg: 'rgba(74,225,118,0.1)', label: 'SUCCESS' },
  BLOCKED: { color: 'var(--so-error, #ffb4ab)', bg: 'rgba(255,180,171,0.15)', label: 'BLOCKED' },
  ROLLBACK: { color: 'var(--so-secondary, #4cd7f6)', bg: 'rgba(76,215,246,0.1)', label: 'ROLLBACK' },
}

function SeverityBadge({ severity }: { severity: Severity }) {
  const cfg = SEVERITY_CONFIG[severity]
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: 4,
        background: cfg.bg,
        color: cfg.color,
        fontSize: 11,
        fontWeight: 600,
        fontFamily: 'var(--font-mono, monospace)',
        whiteSpace: 'nowrap',
      }}
    >
      {severity}
    </span>
  )
}

function StatusBadgeLocal({ status }: { status: EventStatus }) {
  const cfg = STATUS_CONFIG[status]
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        borderRadius: 4,
        background: cfg.bg,
        color: cfg.color,
        fontSize: 11,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.color, flexShrink: 0 }}
      />
      {cfg.label}
    </span>
  )
}

// ─── Columns ──────────────────────────────────────────────────────────────────

function buildColumns(onRow: (record: AuditEvent) => void): ColumnsType<AuditEvent> {
  return [
    {
      title: 'Timestamp (UTC)',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 160,
      render: (ts: string, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 11,
              fontWeight: 600,
              color: 'var(--so-on-surface)',
              whiteSpace: 'nowrap',
            }}
          >
            {ts}
          </span>
          <span style={{ fontSize: 10, color: 'var(--so-outline)' }}>{record.timeAgo}</span>
        </div>
      ),
    },
    {
      title: 'Severity',
      dataIndex: 'severity',
      key: 'severity',
      width: 90,
      render: (sev: Severity) => <SeverityBadge severity={sev} />,
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 130,
      render: (cat: string) => (
        <Tag
          style={{
            background: 'var(--so-surface-container)',
            border: '1px solid var(--so-outline-variant)',
            color: 'var(--so-on-surface-variant)',
            fontSize: 11,
          }}
        >
          {cat}
        </Tag>
      ),
    },
    {
      title: 'Actor / Principal',
      dataIndex: 'actor',
      key: 'actor',
      width: 160,
      render: (_: string, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontWeight: 600, fontSize: 12, color: 'var(--so-on-surface)' }}>
            {record.actor}
          </span>
          <span style={{ fontSize: 10, color: 'var(--so-on-surface-variant)' }}>
            {record.actorRole}
          </span>
        </div>
      ),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      render: (_: string, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 11,
              fontWeight: 600,
              color: 'var(--so-primary)',
            }}
          >
            {record.action}
          </span>
          <span style={{ fontSize: 11, color: 'var(--so-on-surface-variant)' }}>
            {record.actionDesc}
          </span>
        </div>
      ),
    },
    {
      title: 'Resource / Target',
      dataIndex: 'resource',
      key: 'resource',
      width: 200,
      render: (_: string, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--so-on-surface)' }}>
            {record.resource}
          </span>
          <span style={{ fontSize: 10, color: 'var(--so-outline)' }}>{record.resourceDetail}</span>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: EventStatus) => <StatusBadgeLocal status={status} />,
    },
    {
      title: 'Integrity Hash',
      dataIndex: 'hash',
      key: 'hash',
      width: 130,
      render: (hash: string) => (
        <span
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 11,
            color: 'var(--so-tertiary)',
          }}
        >
          {hash}
        </span>
      ),
    },
    {
      title: 'Inspect',
      key: 'inspect',
      width: 70,
      align: 'right' as const,
      render: (_: unknown, record) => (
        <Button
          size="small"
          type="text"
          style={{ color: 'var(--so-primary)', fontSize: 11 }}
          onClick={(e) => {
            e.stopPropagation()
            onRow(record)
          }}
        >
          View
        </Button>
      ),
    },
  ]
}

// ─── Event Detail Modal ───────────────────────────────────────────────────────

function EventDetailModal({
  event,
  onClose,
}: {
  event: AuditEvent | null
  onClose: () => void
}) {
  if (!event) return null

  const rawJson = JSON.stringify(
    {
      event_id: event.eventId,
      timestamp_utc: event.timestamp + 'Z',
      severity: event.severity,
      actor: {
        principal: event.actor,
        role: event.actorRole,
        source_ip: event.actorIp,
      },
      action: event.action,
      action_desc: event.actionDesc,
      scope: {
        resource: event.resource,
        detail: event.resourceDetail,
      },
      auth_level: event.authLevel,
      category: event.category,
      status: event.status,
      crypto_integrity: {
        leaf_hash: event.hash,
        merkle_root: '0x8df4192e4ab0991823f982187bc91a01',
        s3_worm_etag: 'W/"28fba10912cb8491024"',
      },
      compliance: {
        soc2_tag: 'CC6.1-CHANGE_MANAGEMENT',
        iso27001_control: 'A.12.4.1',
      },
    },
    null,
    2,
  )

  return (
    <Modal
      open={event !== null}
      onCancel={onClose}
      width={760}
      footer={null}
      title={null}
      styles={{
        container: {
          padding: 0,
          background: 'var(--so-surface-container-low, #0d1c2d)',
          borderRadius: 8,
          overflow: 'hidden',
        },
      }}
    >
      {/* Modal header gradient bar */}
      <div
        style={{
          height: 3,
          background: 'linear-gradient(90deg, var(--so-secondary), var(--so-primary), var(--so-secondary))',
        }}
      />
      {/* Modal header */}
      <div
        style={{
          padding: '16px 20px 12px',
          borderBottom: '1px solid var(--so-outline-variant)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <AuditOutlined style={{ fontSize: 20, color: 'var(--so-primary)' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--so-on-surface)' }}>
              Cryptographic Proof &amp; Audit Dossier
            </span>
            <span
              style={{
                fontSize: 11,
                color: 'var(--so-outline)',
                fontFamily: 'JetBrains Mono, monospace',
              }}
            >
              Event Record:{' '}
              <span style={{ color: 'var(--so-primary)', fontWeight: 600 }}>{event.eventId}</span>
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 10px',
              borderRadius: 4,
              background: 'rgba(74,225,118,0.12)',
              color: 'var(--so-tertiary)',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            <SafetyCertificateOutlined /> WORM VERIFIED
          </span>
          <Button type="text" size="small" icon={<CloseOutlined />} onClick={onClose} />
        </div>
      </div>

      {/* Modal body */}
      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Actor attestation */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 6,
            background: 'var(--so-surface-container)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{ fontSize: 10, color: 'var(--so-outline)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}
            >
              Actor Attestation
            </span>
            <span style={{ fontSize: 11, color: 'var(--so-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircleOutlined /> Attested
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <div>
              <div style={{ fontSize: 10, color: 'var(--so-outline)' }}>Actor</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--so-on-surface)' }}>
                {event.actor}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--so-outline)' }}>Role</div>
              <div style={{ fontSize: 12, color: 'var(--so-on-surface-variant)' }}>
                {event.actorRole}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--so-outline)' }}>Source IP</div>
              <div
                style={{
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono, monospace',
                  color: 'var(--so-secondary)',
                }}
              >
                {event.actorIp}
              </div>
            </div>
          </div>
        </div>

        {/* Action + status */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 6,
            background: 'var(--so-surface-container)',
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--so-primary)',
              }}
            >
              {event.action}
            </span>
            <span style={{ fontSize: 12, color: 'var(--so-on-surface-variant)' }}>
              {event.actionDesc}
            </span>
            <span style={{ fontSize: 11, color: 'var(--so-outline)' }}>
              {event.resource} · {event.resourceDetail}
            </span>
          </div>
          <StatusBadgeLocal status={event.status} />
        </div>

        {/* Raw JSON payload */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{ fontSize: 10, color: 'var(--so-outline)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}
            >
              Cryptographic Event Envelope
            </span>
          </div>
          <pre
            style={{
              padding: 12,
              borderRadius: 6,
              background: 'var(--so-surface-container-lowest, #010f1f)',
              color: 'var(--so-on-surface-variant)',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 11,
              lineHeight: 1.6,
              overflowX: 'auto',
              margin: 0,
              maxHeight: 280,
              overflowY: 'auto',
            }}
          >
            {rawJson}
          </pre>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 8,
            borderTop: '1px solid var(--so-outline-variant)',
          }}
        >
          <span style={{ fontSize: 11, color: 'var(--so-on-surface-variant)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <SecurityScanOutlined style={{ color: 'var(--so-tertiary)' }} />
            S3 Vault Retention: 7 Years WORM
          </span>
          <Button
            icon={<DownloadOutlined />}
            size="small"
            onClick={onClose}
          >
            Export Proof (.zip)
          </Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AuditLogsPage() {
  const [bannerVisible, setBannerVisible] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [severity, setSeverity] = useState('all')
  const [timeRange, setTimeRange] = useState('24h')

  const filtered = AUDIT_EVENTS.filter((e) => {
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      e.actor.toLowerCase().includes(q) ||
      e.action.toLowerCase().includes(q) ||
      e.resource.toLowerCase().includes(q) ||
      e.eventId.toLowerCase().includes(q)
    const matchCategory = category === 'all' || e.category === category
    const matchSeverity = severity === 'all' || e.severity === severity
    return matchSearch && matchCategory && matchSeverity
  })

  const columns = buildColumns(setSelectedEvent)

  return (
    <section>
      <PageHeader
        title="Audit Logs & Compliance"
        clusterTag="WORM Locked"
        description="Immutable chronological trail of all fleet operations, authentication events, remote command dispatches, and policy modifications."
        crumbs={[
          { label: 'Fleet Ops' },
          { label: 'Compliance & Security' },
          { label: 'Audit Logs' },
        ]}
        extra={
          <>
            <Button icon={<SafetyCertificateOutlined />}>Verify Cryptographic Chain</Button>
            <Button icon={<LinkOutlined />}>Configure Log Streaming (SIEM)</Button>
            <Button type="primary" icon={<DownloadOutlined />}>
              Export Compliance Bundle
            </Button>
          </>
        }
      />

      {/* KPI Metric Cards */}
      <div className="so-kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, padding: '0 0 12px' }}>
        <MetricCard
          label="Total Audited Events (30d)"
          value="1,482,910"
          trend="+3.8%"
          trendType="positive"
          hint="100% cryptographically hashed (SHA-256)"
          icon={<AuditOutlined />}
        />
        <MetricCard
          label="Privileged Operations Today"
          value="34"
          hint="Dual-SRE authorized: 12 · Policy gate: 0 rejected"
          icon={<SafetyCertificateOutlined />}
        />
        <MetricCard
          label="Integrity Verification"
          value="100% PASSED"
          trendType="positive"
          hint="Merkle root: 0x8df4...bc91 (Vault S3 WORM)"
          icon={<CheckCircleOutlined />}
        />
        <MetricCard
          label="SIEM Streaming"
          value="12ms latency"
          hint="Splunk + Datadog · 0 backlog"
          icon={
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '1px 8px',
                borderRadius: 4,
                background: 'rgba(74,225,118,0.12)',
                color: 'var(--so-tertiary)',
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: 'var(--so-tertiary)',
                  animation: 'pulse 1.5s infinite',
                }}
              />
              ACTIVE
            </span>
          }
        />
      </div>

      {/* Cryptographic Banner */}
      {bannerVisible && (
        <div
          className="so-card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 12,
            padding: '10px 16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'rgba(74,225,118,0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--so-tertiary)',
                flexShrink: 0,
                fontSize: 18,
              }}
            >
              <SecurityScanOutlined />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--so-on-surface)' }}>
                  Merkle Signature Ledger Active
                </span>
                <span
                  style={{
                    padding: '1px 8px',
                    borderRadius: 4,
                    background: 'var(--so-surface-container)',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: 11,
                    color: 'var(--so-secondary)',
                  }}
                >
                  Block #482,901
                </span>
              </div>
              <span style={{ fontSize: 11, color: 'var(--so-on-surface-variant)' }}>
                Latest Hash:{' '}
                <span
                  style={{
                    color: 'var(--so-primary)',
                    fontFamily: 'JetBrains Mono, monospace',
                    userSelect: 'all',
                  }}
                >
                  0x74f28ba9c1a012d98c22941fe98a8342
                </span>
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <span style={{ fontSize: 11, color: 'var(--so-outline)' }}>Anchor sync: 42s ago</span>
            <Button
              type="text"
              size="small"
              icon={<CloseOutlined />}
              onClick={() => setBannerVisible(false)}
              title="Dismiss banner"
            />
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div
        className="so-card"
        style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <Input
            placeholder="Search events, actors, resources..."
            prefix={<AuditOutlined style={{ color: 'var(--so-outline)' }} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 260 }}
            allowClear
          />
          <Select
            value={category}
            onChange={setCategory}
            style={{ width: 180 }}
            options={[
              { value: 'all', label: 'All Events' },
              { value: 'Auth Events', label: 'Auth Events' },
              { value: 'Command Dispatch', label: 'Command Dispatch' },
              { value: 'Policy Change', label: 'Policy Change' },
              { value: 'Config Change', label: 'Config Change' },
              { value: 'Firmware & OTA', label: 'Firmware & OTA' },
            ]}
          />
          <Select
            value={severity}
            onChange={setSeverity}
            style={{ width: 140 }}
            options={[
              { value: 'all', label: 'All Severity' },
              { value: 'INFO', label: 'INFO' },
              { value: 'WARN', label: 'WARN' },
              { value: 'CRITICAL', label: 'CRITICAL' },
            ]}
          />
          {/* Time range pills */}
          <div style={{ display: 'flex', gap: 4 }}>
            {['1h', '6h', '24h', '7d'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTimeRange(t)}
                style={{
                  padding: '3px 10px',
                  borderRadius: 4,
                  border: '1px solid',
                  borderColor:
                    timeRange === t ? 'var(--so-primary)' : 'var(--so-outline-variant)',
                  background:
                    timeRange === t ? 'rgba(173,198,255,0.12)' : 'var(--so-surface-container)',
                  color: timeRange === t ? 'var(--so-primary)' : 'var(--so-on-surface-variant)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        {/* Compliance scope + count */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{ fontSize: 10, color: 'var(--so-outline)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginRight: 4 }}
            >
              Compliance Scope:
            </span>
            {['SOC 2 Type II', 'ISO 27001 (A.12.4)', 'NIST SP 800-53 (AU-2)', 'IEC 62443-4-2'].map(
              (s, i) => (
                <button
                  key={s}
                  type="button"
                  style={{
                    padding: '2px 10px',
                    borderRadius: 4,
                    border: 'none',
                    background:
                      i === 0
                        ? 'rgba(173,198,255,0.15)'
                        : 'var(--so-surface-container)',
                    color: i === 0 ? 'var(--so-primary)' : 'var(--so-on-surface-variant)',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {s}
                </button>
              ),
            )}
          </div>
          <span style={{ fontSize: 11, color: 'var(--so-on-surface-variant)' }}>
            Showing {filtered.length} of 1,482,910 events
          </span>
        </div>
      </div>

      {/* Immutable Event Log Table */}
      <div className="so-card" style={{ padding: 0, overflow: 'hidden' }}>
        <Table<AuditEvent>
          dataSource={filtered}
          columns={columns}
          pagination={{ pageSize: 25, showTotal: (t) => `${t} events`, size: 'small' }}
          size="small"
          scroll={{ x: 1100 }}
          onRow={(record) => ({
            onClick: () => setSelectedEvent(record),
            style: { cursor: 'pointer' },
          })}
          rowKey="key"
        />
      </div>

      {/* Event Detail Modal */}
      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </section>
  )
}
