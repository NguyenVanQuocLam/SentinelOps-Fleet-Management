import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  BookOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  HourglassOutlined,
  LockOutlined,
  RadarChartOutlined,
  SafetyOutlined,
  SettingOutlined,
  SlidersOutlined,
  ThunderboltOutlined,
  WifiOutlined,
} from '@ant-design/icons'
import { Button, Progress, Tag } from 'antd'
import { useState } from 'react'
import { PageHeader } from '@/components/PageHeader'

type Strategy = 'canary' | 'linear' | 'all'

interface CanaryRing {
  id: string
  label: string
  name: string
  tag: string
  nodes: string
  soakLabel: string
  soakValue: string
  shareLabel: string
  shareValue: string
  sharePercent: number
  footnote: string
  footnoteSecondary: string
  color: string
}

interface FleetTarget {
  key: string
  site: string
  region: string
  nodes: number
  platform: string
  ring: string
  status: string
}

interface HealthGate {
  id: string
  metric: string
  threshold: string
  window: string
  mode: string
  modeColor: string
  enabled: boolean
}

const CANARY_RINGS: CanaryRing[] = [
  {
    id: 'r0',
    label: 'R0',
    name: 'Internal Dogfood / Test Lab',
    tag: 'Austin DC Alpha',
    nodes: '12 nodes • Austin Alpha Testbed Rack 4A & 4B',
    soakLabel: 'Soak Window',
    soakValue: '2 Hours',
    shareLabel: 'Fleet Share',
    shareValue: '2.4%',
    sharePercent: 2,
    footnote: '✓ Zero Kernel Panic Soak Guard active',
    footnoteSecondary: 'Promotes automatically to Ring 1 on 0 error logs',
    color: 'var(--so-primary)',
  },
  {
    id: 'r1',
    label: 'R1',
    name: 'Canary Edge Nodes',
    tag: '4 Critical Sites',
    nodes: '25 nodes • Berlin, Dallas, Singapore, Frankfurt',
    soakLabel: 'Soak Window',
    soakValue: '6 Hours',
    shareLabel: 'Fleet Share',
    shareValue: '5.1%',
    sharePercent: 5,
    footnote: '⟳ Automated verification gate • MQTT reconnect latency < 400ms',
    footnoteSecondary: 'Rolls back automatically if failure rate > 1 node',
    color: 'var(--so-secondary)',
  },
  {
    id: 'r2',
    label: 'R2',
    name: 'Regional Early Adopters',
    tag: '14 Production Zones',
    nodes: '125 nodes • Industrial Edge Distribution Group B',
    soakLabel: 'Soak Window',
    soakValue: '12 Hours',
    shareLabel: 'Fleet Share',
    shareValue: '25.6%',
    sharePercent: 26,
    footnote: '⚡ Staggered upgrade batches: 25 devices concurrent',
    footnoteSecondary: 'Manual on-call gate before Ring 3 promotion',
    color: 'var(--so-primary)',
  },
  {
    id: 'r3',
    label: 'R3',
    name: 'General Production Fleet',
    tag: 'Global Sites',
    nodes: '338 nodes • Continuous rollout cadence',
    soakLabel: 'Delivery Rate',
    soakValue: '20 dev/hr',
    shareLabel: 'Fleet Share',
    shareValue: '69.2%',
    sharePercent: 69,
    footnote: '↻ Adaptive bandwidth throttling • Rollback radius: site-isolated',
    footnoteSecondary: 'Estimated duration: 16.9 hrs',
    color: 'var(--so-muted)',
  },
]

const FLEET_TARGETS: FleetTarget[] = [
  { key: '1', site: 'Austin Alpha Rack', region: 'US-South', nodes: 12, platform: 'EdgeGate Industrial', ring: 'Ring 0', status: 'PENDING' },
  { key: '2', site: 'Berlin Edge Hub', region: 'EU-West', nodes: 8, platform: 'EdgeGate Industrial', ring: 'Ring 1', status: 'PENDING' },
  { key: '3', site: 'Singapore Gateway', region: 'APAC', nodes: 9, platform: 'EdgeGate Industrial', ring: 'Ring 1', status: 'PENDING' },
  { key: '4', site: 'Dallas Core Cluster', region: 'US-Central', nodes: 44, platform: 'EdgeGate Industrial', ring: 'Ring 2', status: 'PENDING' },
]

const HEALTH_GATES: HealthGate[] = [
  {
    id: 'hg1',
    metric: 'Kernel Panic / Crash Dump',
    threshold: '> 0.05% nodes',
    window: '300s post-boot',
    mode: 'STRICT TRIPWIRE',
    modeColor: 'var(--so-error)',
    enabled: true,
  },
  {
    id: 'hg2',
    metric: 'MQTT & Telemetry Latency',
    threshold: '≤ 450ms (p95)',
    window: '> 3 periods (45s)',
    mode: 'AUTO-FREEZE',
    modeColor: 'var(--so-secondary)',
    enabled: true,
  },
  {
    id: 'hg3',
    metric: 'CPU Load (5m Average)',
    threshold: '> 85% sustained',
    window: '5 min rolling',
    mode: 'PAUSE & ALERT',
    modeColor: 'var(--so-warning, #faad14)',
    enabled: true,
  },
  {
    id: 'hg4',
    metric: 'Memory Pressure',
    threshold: '< 50 MB free heap',
    window: '2 min sustained',
    mode: 'STRICT TRIPWIRE',
    modeColor: 'var(--so-error)',
    enabled: true,
  },
  {
    id: 'hg5',
    metric: 'OTA Download Failure Rate',
    threshold: '> 2% of cohort',
    window: 'Per ring window',
    mode: 'AUTO-ROLLBACK',
    modeColor: 'var(--so-primary)',
    enabled: true,
  },
]

const GANTT_BARS = [
  { label: 'R0: Lab Soak', time: '00:00 – 02:00', offset: 0, width: 8, color: 'var(--so-primary)' },
  { label: 'R1: Canary Edge (5%)', time: '02:00 – 08:00', offset: 8, width: 17, color: 'var(--so-secondary)' },
  { label: 'R2: Regional (25%)', time: '08:00 – 20:00', offset: 25, width: 33, color: 'var(--so-primary)' },
  { label: 'R3: General Fleet (70%)', time: '20:00 – 36:00', offset: 58, width: 42, color: 'var(--so-tertiary, #4ae176)' },
]

export default function FirmwareRolloutPage() {
  const [currentStep] = useState(1) // Step 2 is active (0-indexed)
  const [strategy, setStrategy] = useState<Strategy>('canary')

  const steps = [
    { label: 'Artifact & Target Fleet', status: 'done' as const },
    { label: 'Canary Rings & Cadence', status: 'active' as const },
    { label: 'Health Gates & Rollback', status: 'pending' as const },
    { label: 'Blast Radius & Launch', status: 'pending' as const },
  ]

  return (
    <section>
      <PageHeader
        title="Batch Firmware Rollout"
        description="Orchestrate staged, canary-driven over-the-air firmware upgrades with automated health gates and rollback policies."
        crumbs={[{ label: 'Fleet Ops' }, { label: 'Control & Orchestration' }, { label: 'Firmware Rollout' }]}
        extra={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Tag color="blue" style={{ fontFamily: 'var(--so-font-mono)', fontSize: 11 }}>OTA PIPELINE v2.4</Tag>
            <Tag color="green" style={{ fontFamily: 'var(--so-font-mono)', fontSize: 11 }}>
              <span style={{ marginRight: 4 }}>●</span>A/B Fail-Safe Ready
            </Tag>
            <Button icon={<BookOutlined />} size="small">
              Save as Draft Pipeline
            </Button>
            <Button icon={<RadarChartOutlined />} type="default" size="small" style={{ color: 'var(--so-secondary)' }}>
              View Active Rollouts (3)
            </Button>
          </div>
        }
      />

      {/* 4-Step Stepper */}
      <div className="so-card" style={{ margin: '0 16px 16px', padding: '12px 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {steps.map((step, idx) => {
            const isCurrent = idx === currentStep
            const isDone = step.status === 'done'
            const isPending = step.status === 'pending'
            return (
              <div
                key={idx}
                className={isCurrent ? 'so-card' : ''}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 6,
                  background: isCurrent
                    ? 'var(--so-surface-high)'
                    : isDone
                    ? 'var(--so-surface)'
                    : 'transparent',
                  opacity: isPending ? 0.6 : 1,
                  boxShadow: isCurrent ? '0 0 12px rgba(77,142,255,0.15)' : undefined,
                  borderBottom: isCurrent ? '2px solid var(--so-primary)' : undefined,
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    background: isDone
                      ? 'rgba(74,225,118,0.15)'
                      : isCurrent
                      ? 'var(--so-primary)'
                      : 'var(--so-surface-high)',
                    color: isDone
                      ? 'var(--so-tertiary, #4ae176)'
                      : isCurrent
                      ? '#fff'
                      : 'var(--so-muted)',
                    fontSize: isDone ? 14 : 11,
                    fontWeight: 600,
                  }}
                >
                  {isDone ? <CheckOutlined /> : idx + 1}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 10,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      fontFamily: 'var(--so-font-mono)',
                      color: isDone
                        ? 'var(--so-tertiary, #4ae176)'
                        : isCurrent
                        ? 'var(--so-primary)'
                        : 'var(--so-muted)',
                      fontWeight: isCurrent ? 600 : 400,
                    }}
                  >
                    {isDone ? `Step ${idx + 1} • Completed` : isCurrent ? 'Current Stage' : `Step ${idx + 1}`}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: isCurrent ? 600 : 500,
                      color: isPending ? 'var(--so-muted)' : 'var(--so-text)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {step.label}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Main Body: 2-col layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '7fr 5fr', gap: 16, padding: '0 16px 16px' }}>
        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Strategy Selector Section */}
          <div className="so-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <RadarChartOutlined style={{ color: 'var(--so-secondary)', fontSize: 18 }} />
                <span style={{ fontSize: 15, fontWeight: 600 }}>Deployment Strategy Architecture</span>
              </div>
              <span className="so-muted" style={{ fontSize: 11, fontFamily: 'var(--so-font-mono)', background: 'var(--so-surface)', padding: '2px 8px', borderRadius: 4 }}>
                Strategy: Canary Ring Topology
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {/* Canary Phased Ring - Selected */}
              <div
                onClick={() => setStrategy('canary')}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: strategy === 'canary' ? 'var(--so-surface-high)' : 'var(--so-surface)',
                  border: strategy === 'canary' ? '1px solid var(--so-primary)' : '1px solid transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  boxShadow: strategy === 'canary' ? '0 2px 8px rgba(77,142,255,0.15)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--so-primary)' }}>Canary Phased Ring</span>
                  {strategy === 'canary' && (
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--so-primary)', boxShadow: '0 0 8px rgba(77,142,255,0.8)' }} />
                  )}
                </div>
                <p className="so-muted" style={{ fontSize: 11, margin: 0, lineHeight: 1.5 }}>
                  Staged blast-radius escalation with auto-pausing health gates after every soaked cohort.
                </p>
                <div style={{ marginTop: 4, padding: '4px 6px', background: 'rgba(0,0,0,0.2)', borderRadius: 4, display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 11, color: 'var(--so-tertiary, #4ae176)', fontFamily: 'var(--so-font-mono)' }}>Recommended</span>
                  <span className="so-muted" style={{ fontSize: 11, fontFamily: 'var(--so-font-mono)' }}>4 Ring Gates</span>
                </div>
              </div>

              {/* Linear Rolling */}
              <div
                onClick={() => setStrategy('linear')}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: strategy === 'linear' ? 'var(--so-surface-high)' : 'var(--so-surface)',
                  border: strategy === 'linear' ? '1px solid var(--so-primary)' : '1px solid transparent',
                  cursor: 'pointer',
                  opacity: strategy === 'linear' ? 1 : 0.8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Linear Rolling</span>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--so-muted)' }} />
                </div>
                <p className="so-muted" style={{ fontSize: 11, margin: 0, lineHeight: 1.5 }}>
                  Evenly distributed rollouts: 10% fleet deployment every 30 minutes without ring soak delays.
                </p>
                <div style={{ marginTop: 4, padding: '4px 6px', background: 'rgba(0,0,0,0.2)', borderRadius: 4, display: 'flex', justifyContent: 'space-between' }}>
                  <span className="so-muted" style={{ fontSize: 11, fontFamily: 'var(--so-font-mono)' }}>Fixed Intervals</span>
                  <span className="so-muted" style={{ fontSize: 11, fontFamily: 'var(--so-font-mono)' }}>10 Batches</span>
                </div>
              </div>

              {/* All-at-Once Direct — Locked */}
              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: 'var(--so-surface)',
                  opacity: 0.4,
                  cursor: 'not-allowed',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--so-error)' }}>All-at-Once Direct</span>
                  <LockOutlined style={{ color: 'var(--so-error)', fontSize: 14 }} />
                </div>
                <p className="so-muted" style={{ fontSize: 11, margin: 0, lineHeight: 1.5 }}>
                  Simultaneous broadcast across 500 edge gateways. High failure and network saturation risk.
                </p>
                <div style={{ marginTop: 4, padding: '4px 6px', background: 'rgba(0,0,0,0.2)', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <LockOutlined style={{ fontSize: 12, color: 'var(--so-error)' }} />
                  <span style={{ fontSize: 11, color: 'var(--so-error)', fontFamily: 'var(--so-font-mono)' }}>Locked by SRE Policy</span>
                </div>
              </div>
            </div>
          </div>

          {/* Canary Rings Hierarchy */}
          <div className="so-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SlidersOutlined style={{ color: 'var(--so-primary)', fontSize: 18 }} />
                  <span style={{ fontSize: 15, fontWeight: 600 }}>Canary Rings Configuration</span>
                </div>
                <p className="so-muted" style={{ fontSize: 11, margin: '2px 0 0 26px' }}>
                  4 automated promotion gates spanning 488 active target nodes.
                </p>
              </div>
              <Button icon={<SettingOutlined />} size="small" type="text">
                Adjust Thresholds
              </Button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {CANARY_RINGS.map((ring) => (
                <div
                  key={ring.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: 'var(--so-surface)',
                    border: '1px solid var(--so-border, rgba(255,255,255,0.08))',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        className="so-mono-cell"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 6,
                          background: 'var(--so-surface-low)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: 12,
                          color: ring.color,
                          flexShrink: 0,
                        }}
                      >
                        {ring.label}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 12, fontWeight: 600 }}>{ring.name}</span>
                          <Tag
                            style={{
                              fontSize: 10,
                              fontFamily: 'var(--so-font-mono)',
                              margin: 0,
                              lineHeight: '16px',
                            }}
                          >
                            {ring.tag}
                          </Tag>
                        </div>
                        <div className="so-muted" style={{ fontSize: 11, marginTop: 2 }}>{ring.nodes}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <div style={{ background: 'var(--so-surface-low)', padding: '4px 10px', borderRadius: 6, textAlign: 'center' }}>
                        <div className="so-muted" style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--so-font-mono)' }}>
                          {ring.soakLabel}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--so-font-mono)' }}>{ring.soakValue}</div>
                      </div>
                      <div style={{ background: 'var(--so-surface-low)', padding: '4px 10px', borderRadius: 6, textAlign: 'center' }}>
                        <div className="so-muted" style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--so-font-mono)' }}>
                          {ring.shareLabel}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--so-font-mono)', color: 'var(--so-secondary)' }}>
                          {ring.shareValue}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--so-border, rgba(255,255,255,0.06))' }}>
                    <Progress
                      percent={ring.sharePercent}
                      showInfo={false}
                      size="small"
                      strokeColor="var(--so-primary)"
                      trailColor="var(--so-surface-high)"
                      style={{ marginBottom: 4 }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontFamily: 'var(--so-font-mono)' }}>
                      <span className="so-muted">{ring.footnote}</span>
                      <span className="so-muted">{ring.footnoteSecondary}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Network Throttling */}
          <div className="so-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <WifiOutlined style={{ color: 'var(--so-secondary)', fontSize: 18 }} />
              <span style={{ fontSize: 15, fontWeight: 600 }}>Network Throttling & Cellular Gateway Constraints</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div style={{ background: 'var(--so-surface)', padding: 12, borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 500 }}>Max Simultaneous Downloads</span>
                  <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--so-font-mono)', color: 'var(--so-primary)', background: 'var(--so-surface-high)', padding: '1px 8px', borderRadius: 4 }}>4</span>
                </div>
                <p className="so-muted" style={{ fontSize: 11, margin: 0 }}>
                  Limits simultaneous LTE backhaul strain on private APNs to prevent telemetry packet dropouts.
                </p>
              </div>
              <div style={{ background: 'var(--so-surface)', padding: 12, borderRadius: 8 }}>
                <div style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, display: 'block' }}>Site Local Maintenance Window</span>
                  <span className="so-muted" style={{ fontSize: 11 }}>Restrict OTA reboot triggers to 01:00 – 05:00 local site time.</span>
                </div>
                <div style={{ marginTop: 6 }}>
                  <Tag color="green" style={{ fontSize: 10, fontFamily: 'var(--so-font-mono)' }}>Enforced Across 8 Timezones</Tag>
                </div>
              </div>
            </div>
            <div style={{ marginTop: 10, background: 'var(--so-surface)', padding: '8px 12px', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12 }}>Network Retry & Handshake Policy: <span className="so-muted">Exponential backoff (Initial: 60s, Max: 10m)</span></span>
              <span style={{ fontSize: 11, fontFamily: 'var(--so-font-mono)', background: 'var(--so-surface-high)', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>3 Attempts</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Firmware Package Manifest */}
          <div className="so-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ThunderboltOutlined style={{ color: 'var(--so-secondary)', fontSize: 18 }} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>Firmware Package Manifest</span>
              </div>
              <Tag color="green" style={{ fontSize: 10, fontFamily: 'var(--so-font-mono)' }}>
                <SafetyOutlined style={{ marginRight: 4 }} />Signed Release
              </Tag>
            </div>

            <div style={{ background: 'var(--so-surface)', padding: 10, borderRadius: 8, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--so-font-mono)', color: 'var(--so-primary)' }}>
                  edge-os-v2.5.0-rc3-lts.bin
                </span>
                <Tag style={{ fontSize: 10, fontFamily: 'var(--so-font-mono)' }}>LTS Kernel 6.1</Tag>
              </div>
              <div className="so-muted so-mono-cell" style={{ fontSize: 10 }}>
                SHA256: e8f27ab941219cd80145be40ff0219ca9b41
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div style={{ background: 'var(--so-surface)', padding: '8px 10px', borderRadius: 6 }}>
                <div className="so-muted" style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--so-font-mono)', marginBottom: 2 }}>Target Platform</div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>EdgeGate Industrial</div>
                <div style={{ fontSize: 10, color: 'var(--so-tertiary, #4ae176)', marginTop: 2 }}>488 of 500 Eligible (97.6%)</div>
              </div>
              <div style={{ background: 'var(--so-surface)', padding: '8px 10px', borderRadius: 6 }}>
                <div className="so-muted" style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--so-font-mono)', marginBottom: 2 }}>Payload Optimization</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--so-secondary)' }}>8.4 MB (Delta)</div>
                <div className="so-muted" style={{ fontSize: 10, marginTop: 2, textDecoration: 'line-through' }}>42.8 MB full image</div>
              </div>
            </div>
          </div>

          {/* Fleet Target Table */}
          <div className="so-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>Blast Radius — Fleet Targets</span>
              <Tag style={{ fontFamily: 'var(--so-font-mono)', fontSize: 10 }}>488 Total Nodes</Tag>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--so-border, rgba(255,255,255,0.08))' }}>
                  {['Site', 'Region', 'Nodes', 'Ring', 'Status'].map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: 'left',
                        padding: '4px 8px',
                        fontFamily: 'var(--so-font-mono)',
                        fontSize: 9,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'var(--so-muted)',
                        fontWeight: 400,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FLEET_TARGETS.map((row, i) => (
                  <tr key={row.key} style={{ borderBottom: i < FLEET_TARGETS.length - 1 ? '1px solid var(--so-border, rgba(255,255,255,0.05))' : undefined }}>
                    <td style={{ padding: '6px 8px', fontWeight: 500 }}>{row.site}</td>
                    <td className="so-muted" style={{ padding: '6px 8px', fontFamily: 'var(--so-font-mono)', fontSize: 10 }}>{row.region}</td>
                    <td style={{ padding: '6px 8px', fontFamily: 'var(--so-font-mono)', textAlign: 'center' }}>{row.nodes}</td>
                    <td style={{ padding: '6px 8px' }}>
                      <Tag style={{ fontSize: 9, fontFamily: 'var(--so-font-mono)', margin: 0 }}>{row.ring}</Tag>
                    </td>
                    <td style={{ padding: '6px 8px' }}>
                      <Tag color="default" style={{ fontSize: 9, fontFamily: 'var(--so-font-mono)', margin: 0 }}>{row.status}</Tag>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 36-Hour Horizon Simulation */}
          <div className="so-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>36-Hour Horizon Simulation</span>
              <span className="so-muted" style={{ fontSize: 11, fontFamily: 'var(--so-font-mono)' }}>T+0 to T+36h</span>
            </div>
            <div style={{ background: 'var(--so-surface)', padding: 12, borderRadius: 8, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, fontFamily: 'var(--so-font-mono)', color: 'var(--so-muted)', borderBottom: '1px solid var(--so-border, rgba(255,255,255,0.06))', paddingBottom: 6, marginBottom: 10 }}>
                {['T+0h', 'T+8h', 'T+18h', 'T+28h', 'T+36h'].map((t) => <span key={t}>{t}</span>)}
              </div>
              {GANTT_BARS.map((bar) => (
                <div key={bar.label} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontFamily: 'var(--so-font-mono)', marginBottom: 3 }}>
                    <span>{bar.label}</span>
                    <span className="so-muted">{bar.time}</span>
                  </div>
                  <div style={{ width: '100%', height: 8, background: 'var(--so-surface-high)', borderRadius: 99, overflow: 'hidden', display: 'flex' }}>
                    <div style={{ width: `${bar.offset}%`, flexShrink: 0 }} />
                    <div style={{ width: `${bar.width}%`, background: bar.color, borderRadius: 99, height: '100%' }} />
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div style={{ background: 'var(--so-surface)', padding: '8px 10px', borderRadius: 6 }}>
                <div className="so-muted" style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--so-font-mono)', marginBottom: 2 }}>Projected Finish</div>
                <div style={{ fontSize: 12, fontWeight: 600, fontFamily: 'var(--so-font-mono)' }}>May 16, 08:00 UTC</div>
                <div style={{ fontSize: 10, color: 'var(--so-tertiary, #4ae176)', marginTop: 2 }}>36h 00m Total Duration</div>
              </div>
              <div style={{ background: 'var(--so-surface)', padding: '8px 10px', borderRadius: 6 }}>
                <div className="so-muted" style={{ fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--so-font-mono)', marginBottom: 2 }}>Cellular Bandwidth Pool</div>
                <div style={{ fontSize: 12, fontWeight: 600, fontFamily: 'var(--so-font-mono)', color: 'var(--so-secondary)' }}>4.10 GB Total</div>
                <div className="so-muted" style={{ fontSize: 10, marginTop: 2 }}>Saves ~16.8 GB via delta</div>
              </div>
            </div>
          </div>

          {/* Health Gate Tripwires Matrix */}
          <div className="so-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <SafetyOutlined style={{ color: 'var(--so-tertiary, #4ae176)', fontSize: 16 }} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>Health Gate Tripwires</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--so-tertiary, #4ae176)', display: 'inline-block' }} />
                <span className="so-muted" style={{ fontSize: 11, fontFamily: 'var(--so-font-mono)' }}>5 Gates Active</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {HEALTH_GATES.map((gate) => (
                <div key={gate.id} style={{ background: 'var(--so-surface)', padding: '8px 10px', borderRadius: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 600 }}>{gate.metric}</span>
                    <span style={{ fontSize: 9, fontFamily: 'var(--so-font-mono)', padding: '1px 6px', borderRadius: 4, background: 'rgba(0,0,0,0.3)', color: gate.modeColor, fontWeight: 700, letterSpacing: '0.04em', flexShrink: 0 }}>
                      {gate.mode}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 10, fontFamily: 'var(--so-font-mono)' }}>
                    <span className="so-muted">Threshold: <span style={{ color: 'var(--so-text)' }}>{gate.threshold}</span></span>
                    <span className="so-muted">Window: <span style={{ color: 'var(--so-text)' }}>{gate.window}</span></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SRE Guardrail Verification */}
          <div className="so-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <SafetyOutlined style={{ color: 'var(--so-tertiary, #4ae176)', fontSize: 16 }} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>SRE Guardrail Verification</span>
              </div>
              <Tag style={{ fontSize: 10, fontFamily: 'var(--so-font-mono)' }}>Policy v4.2</Tag>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {/* Passed 1 */}
              <div style={{ display: 'flex', gap: 8, padding: '8px 10px', background: 'var(--so-surface)', borderRadius: 6 }}>
                <CheckCircleOutlined style={{ color: 'var(--so-tertiary, #4ae176)', fontSize: 16, marginTop: 1, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Hardware Security Module (HSM) Signed</div>
                  <div className="so-muted" style={{ fontSize: 11 }}>Validated cryptographic signature against fleet root cert.</div>
                </div>
              </div>
              {/* Passed 2 */}
              <div style={{ display: 'flex', gap: 8, padding: '8px 10px', background: 'var(--so-surface)', borderRadius: 6 }}>
                <CheckCircleOutlined style={{ color: 'var(--so-tertiary, #4ae176)', fontSize: 16, marginTop: 1, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Dual-Boot A/B Partitions Verified</div>
                  <div className="so-muted" style={{ fontSize: 11 }}>Confirmed on 488 target nodes. Inactive slot prepared.</div>
                </div>
              </div>
              {/* Pending */}
              <div style={{ display: 'flex', gap: 8, padding: '8px 10px', background: 'var(--so-surface)', borderRadius: 6 }}>
                <HourglassOutlined style={{ color: 'var(--so-secondary)', fontSize: 16, marginTop: 1, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Two-Man Operator Signoff</div>
                  <div className="so-muted" style={{ fontSize: 11 }}>Alex Chen (Lead SRE) approved. Awaiting secondary approval.</div>
                  <div style={{ fontSize: 10, color: 'var(--so-secondary)', marginTop: 4, fontFamily: 'var(--so-font-mono)' }}>
                    🔔 Paging secondary on-call (David Miller)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Footer Actions */}
      <div
        style={{
          position: 'sticky',
          bottom: 0,
          zIndex: 30,
          background: 'var(--so-surface-low)',
          borderTop: '1px solid var(--so-border, rgba(255,255,255,0.08))',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <Button size="small">Cancel</Button>
          <Button icon={<ArrowLeftOutlined />} size="small">
            Back to Step 1
          </Button>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--so-muted)' }}>
            <ClockCircleOutlined />
            <span>Est. 36h total • 488 nodes</span>
          </div>
          <Button icon={<BookOutlined />} size="small">
            Save Template
          </Button>
          <Button type="primary" icon={<ArrowRightOutlined />} iconPosition="end" size="small">
            Proceed to Health Tripwires (Step 3)
          </Button>
        </div>
      </div>
    </section>
  )
}
