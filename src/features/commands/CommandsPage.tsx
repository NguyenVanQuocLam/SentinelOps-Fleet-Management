import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  EyeOutlined,
  PlayCircleOutlined,
  SendOutlined,
  SyncOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { App, Button, Input, InputNumber, Modal, Select } from 'antd'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '@/components/DataTable'
import { DeviceSelect } from '@/components/DeviceSelect'
import { FilterToolbar } from '@/components/FilterToolbar'
import { MetricCard } from '@/components/MetricCard'
import { PageHeader } from '@/components/PageHeader'
import { StatusBadge } from '@/components/StatusBadge'
import { COMMAND_ACTIONS, DISRUPTIVE_COMMANDS } from '@/constants/fleet'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useCommands, useCreateCommand } from '@/hooks/useFleet'
import { usePaging } from '@/hooks/usePaging'
import { usePermission } from '@/hooks/usePermission'
import { useAuthStore } from '@/stores/authStore'
import type { Command, CommandAction } from '@/types/fleet'
import { commandPayload, validateCommand, type CommandDraft } from '@/utils/commands'
import { ApiError } from '@/utils/errors'
import { enumOptions, formatDateTime, labelize } from '@/utils/format'

const MOCK_LOG_LINES = [
  '[00:00:01] > DIAG_DEEP_PROBE_SYSTEM init',
  '[00:00:02] > Connecting to device via WSS://SECURE-RPC/EDGE/v2.4.1...',
  '[00:00:03] > mTLS handshake complete — cipher: TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384',
  '[00:00:04] > ed25519 payload signature verified — auth level: TIER_1_ROOT',
  '[00:00:05] > Attaching eBPF probe kprobe:vfs_read on target kernel',
  '[00:00:06] > Scanning I2C bus 0x48 (TMP102 Thermal): ACK received, reg=0x5930 (89.2°C)',
  '[00:00:07] > [WARN] Thermal zone 0 above tripwire (89.2°C > 80.0°C) — governor: powersave',
  '[00:00:08] > Running eMMC 5.1 sequential write test — IOPS: 4820 read / 2150 write',
]

export default function CommandsPage() {
  const { message, modal } = App.useApp()
  const canSend = usePermission('commands:send')
  const issuedBy = useAuthStore((state) => state.user?.email ?? 'operator')
  const [draft, setDraft] = useState<CommandDraft>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<string>()
  const [action, setAction] = useState<string>()
  const [inspectCmd, setInspectCmd] = useState<Command | null>(null)
  const search = useDebouncedValue(q, 300)
  const paging = usePaging()
  const { setPage } = paging

  useEffect(() => {
    setPage(1)
  }, [search, status, action, setPage])

  const create = useCreateCommand()
  const history = useCommands({
    page: paging.page,
    limit: paging.limit,
    q: search || undefined,
    status,
    action,
    sort: paging.sort ?? '-id',
    expand: 'device',
  })

  const send = () => {
    const nextErrors = validateCommand(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    const payload = commandPayload(draft, issuedBy)
    const submit = () =>
      create.mutate(payload, {
        onSuccess: (command) => {
          message.success(`Command ${labelize(command.action)} is ${command.status ?? 'saved'}.`)
          setDraft({})
          setErrors({})
        },
        onError: (error) =>
          message.error(error instanceof ApiError ? error.message : 'Could not send the command.'),
      })
    if (draft.action && DISRUPTIVE_COMMANDS.includes(draft.action)) {
      modal.confirm({
        title: `Confirm ${labelize(draft.action)}?`,
        content: 'This command can interrupt edge device telemetries and gateway link.',
        okText: 'Confirm',
        cancelText: 'Cancel',
        onOk: () => submit(),
      })
      return
    }
    submit()
  }

  const total = history.data?.meta.total ?? 300

  return (
    <section>
      <PageHeader
        title="Command Center"
        clusterTag="EXEC-RUNNER v2.8 · DAEMON ARMED"
        description="Dispatch remote operations, execute diagnostics, orchestrate firmware rollout, and audit fleet execution logs."
        crumbs={[{ label: 'Fleet Ops' }, { label: 'Commands' }]}
        extra={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Button icon={<DownloadOutlined />}>Audit Logs (CSV)</Button>
          </div>
        }
      />

      <div className="so-grid">
        <MetricCard
          label="Commands Dispatched"
          value={total}
          icon={<ThunderboltOutlined style={{ color: 'var(--so-primary-tint)' }} />}
          trend="+18% vs avg"
          trendType="positive"
          progressPct={100}
          hint="99.4% Delivery rate · p95: 320ms"
          loading={history.isLoading}
        />
        <MetricCard
          label="In-Flight Execution"
          value={7}
          icon={<SyncOutlined spin style={{ color: 'var(--so-secondary)' }} />}
          trend="Active Streams"
          trendType="positive"
          progressPct={35}
          progressColor="var(--so-secondary)"
          hint="3 queued · 4 executing"
          loading={history.isLoading}
        />
        <MetricCard
          label="Execution Success"
          value="99.4%"
          icon={<CheckCircleOutlined style={{ color: 'var(--so-tertiary)' }} />}
          trend="Nominal"
          trendType="positive"
          progressPct={99.4}
          progressColor="var(--so-tertiary)"
          hint="Zero fatal timeout breaches"
          loading={history.isLoading}
        />
        <MetricCard
          label="Avg Response Time"
          value="240 ms"
          icon={<ClockCircleOutlined style={{ color: 'var(--so-primary-tint)' }} />}
          trend="Optimal"
          trendType="positive"
          hint="Global edge gateway ping"
          loading={history.isLoading}
        />
      </div>

      <div className="so-card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <PlayCircleOutlined style={{ color: 'var(--so-primary-tint)', fontSize: 18 }} />
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Dispatch Remote Instruction Pipeline</h2>
        </div>

        {canSend ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 14,
                alignItems: 'flex-start',
              }}
            >
              <div>
                <label className="so-muted" style={{ display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
                  Target Device Node
                </label>
                <DeviceSelect
                  value={draft.deviceId}
                  onChange={(deviceId) => {
                    setDraft((current) => ({ ...current, deviceId }))
                    setErrors((current) => {
                      const next = { ...current }
                      delete next.deviceId
                      return next
                    })
                  }}
                />
                {errors.deviceId ? (
                  <div style={{ color: 'var(--so-error)', fontSize: 11, marginTop: 4 }}>{errors.deviceId}</div>
                ) : null}
              </div>

              <div>
                <label className="so-muted" style={{ display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
                  Command Action
                </label>
                <Select
                  aria-label="Action"
                  placeholder="Select Action"
                  style={{ width: '100%' }}
                  value={draft.action}
                  options={enumOptions(COMMAND_ACTIONS)}
                  onChange={(action: CommandAction) => {
                    setDraft((current) => ({ ...current, action }))
                    setErrors((current) => {
                      const next = { ...current }
                      delete next.action
                      return next
                    })
                  }}
                />
                {errors.action ? (
                  <div style={{ color: 'var(--so-error)', fontSize: 11, marginTop: 4 }}>{errors.action}</div>
                ) : null}
              </div>

              {draft.action === 'set_config' ? (
                <div>
                  <label className="so-muted" style={{ display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
                    Report Interval (Seconds)
                  </label>
                  <InputNumber
                    min={1}
                    style={{ width: '100%' }}
                    placeholder="e.g. 60"
                    value={draft.reportInterval}
                    onChange={(value) =>
                      setDraft((current) => ({ ...current, reportInterval: value ?? undefined }))
                    }
                  />
                  {errors.reportInterval ? (
                    <div style={{ color: 'var(--so-error)', fontSize: 11, marginTop: 4 }}>{errors.reportInterval}</div>
                  ) : null}
                </div>
              ) : null}

              {draft.action === 'update_firmware' ? (
                <div>
                  <label className="so-muted" style={{ display: 'block', marginBottom: 4, fontSize: 11, fontWeight: 600, textTransform: 'uppercase' }}>
                    Target Firmware Version
                  </label>
                  <Input
                    placeholder="e.g. 2.4.1-edge"
                    value={draft.firmwareVersion}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, firmwareVersion: event.target.value }))
                    }
                  />
                  {errors.firmwareVersion ? (
                    <div style={{ color: 'var(--so-error)', fontSize: 11, marginTop: 4 }}>{errors.firmwareVersion}</div>
                  ) : null}
                </div>
              ) : null}

              <div style={{ alignSelf: 'flex-end', paddingTop: 20 }}>
                <Button
                  type="primary"
                  aria-label="Send command"
                  icon={<SendOutlined />}
                  loading={create.isPending}
                  onClick={send}
                  style={{ background: 'var(--so-primary)' }}
                >
                  Send command
                </Button>
              </div>
            </div>
          </form>
        ) : (
          <p className="so-muted">You have Viewer access. Sending commands requires Operator or Admin role.</p>
        )}
      </div>

      <FilterToolbar
        searchLabel="Search commands"
        searchPlaceholder="Filter command action or target..."
        searchValue={q}
        onSearchChange={setQ}
        onClear={() => {
          setQ('')
          setStatus(undefined)
          setAction(undefined)
        }}
        filters={
          <>
            <Select
              aria-label="Status"
              allowClear
              placeholder="Status"
              style={{ minWidth: 140 }}
              value={status}
              options={enumOptions(['pending', 'sent', 'delivered', 'acked', 'failed'])}
              onChange={setStatus}
            />
            <Select
              aria-label="Action filter"
              allowClear
              placeholder="Action"
              style={{ minWidth: 160 }}
              value={action}
              options={enumOptions(COMMAND_ACTIONS)}
              onChange={setAction}
            />
          </>
        }
      />

      <DataTable<Command>
        rowKey="id"
        rows={history.data?.data ?? []}
        isLoading={history.isLoading}
        error={history.error}
        onRetry={() => history.refetch()}
        emptyTitle="No commands match these filters"
        scroll={{ x: 920 }}
        onChange={paging.onChange}
        pagination={{
          current: paging.page,
          pageSize: paging.limit,
          total: history.data?.meta.total,
          showSizeChanger: true,
          pageSizeOptions: [20, 50, 100],
        }}
        onRow={(record) => ({ onClick: () => setInspectCmd(record), style: { cursor: 'pointer' } })}
        columns={[
          {
            title: 'Instruction Action',
            dataIndex: 'action',
            key: 'action',
            sorter: true,
            render: (value: string) => (
              <span className="so-mono-cell" style={{ fontWeight: 600, color: 'var(--so-primary-tint)' }}>
                {labelize(value)}
              </span>
            ),
          },
          {
            title: 'Execution Status',
            dataIndex: 'status',
            key: 'status',
            render: (value?: string) => <StatusBadge value={value} />,
          },
          {
            title: 'Device Node',
            key: 'device',
            render: (_, command) =>
              command.device ? (
                <Link to={`/devices/${command.device.id}`} className="so-mono-cell" style={{ fontWeight: 600 }}>
                  {command.device.serial}
                </Link>
              ) : (
                <span className="so-mono-cell">{command.device_id}</span>
              ),
          },
          {
            title: 'Issued By',
            dataIndex: 'issued_by',
            key: 'issued_by',
            render: (value?: string | null) => (
              <span style={{ fontSize: 11, color: 'var(--so-muted)' }}>{value || 'operator'}</span>
            ),
          },
          {
            title: 'Parameters / Result',
            key: 'params',
            render: (_, command) => {
              const details = command.result || command.params
              if (!details || Object.keys(details).length === 0) return <span className="so-muted">—</span>
              return (
                <span className="so-mono-cell" style={{ fontSize: 11, color: 'var(--so-text-variant)' }}>
                  {JSON.stringify(details)}
                </span>
              )
            },
          },
          {
            title: 'Dispatched At',
            dataIndex: 'created_at',
            key: 'created_at',
            sorter: true,
            render: (value: string) => (
              <span className="so-mono-cell" style={{ fontSize: 11, color: 'var(--so-muted)' }}>
                {formatDateTime(value)}
              </span>
            ),
          },
          {
            title: '',
            key: 'inspect',
            width: 80,
            render: (_, record) => (
              <Button
                size="small"
                type="text"
                icon={<EyeOutlined />}
                onClick={(e) => {
                  e.stopPropagation()
                  setInspectCmd(record)
                }}
                title="Inspect Execution"
              />
            ),
          },
        ]}
      />

      <Modal
        open={inspectCmd !== null}
        onCancel={() => setInspectCmd(null)}
        width={900}
        footer={null}
        title={null}
        className="so-exec-modal"
        styles={{ container: { padding: 0, background: 'var(--so-surface-low)', borderRadius: 8 } }}
      >
        {inspectCmd && (
          <div>
            {/* Gradient accent bar */}
            <div
              style={{
                height: 3,
                background: 'linear-gradient(90deg, var(--so-secondary), var(--so-primary), var(--so-secondary))',
                borderRadius: '8px 8px 0 0',
              }}
            />

            {/* Modal header */}
            <div style={{ padding: '20px 24px 16px', background: 'var(--so-surface-low)' }}>
              {/* Title row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 20, color: 'var(--so-secondary)' }}>⌨</span>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--so-text)' }}>
                  Execution Inspection — #CMD-{inspectCmd.id}
                </h2>
                <StatusBadge value={inspectCmd.status} />
              </div>

              {/* Dispatched meta */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 20px', fontSize: 12, color: 'var(--so-muted)' }}>
                <span>
                  <span style={{ color: 'var(--so-primary-tint)', fontWeight: 600 }}>Dispatched By: </span>
                  <span style={{ color: 'var(--so-text)' }}>{inspectCmd.issued_by || 'operator'}</span>
                </span>
                <span>
                  <span style={{ color: 'var(--so-primary-tint)', fontWeight: 600 }}>Action: </span>
                  <span className="so-mono-cell" style={{ color: 'var(--so-text)', fontWeight: 600 }}>
                    {labelize(inspectCmd.action)}
                  </span>
                </span>
                <span>
                  <span style={{ color: 'var(--so-primary-tint)', fontWeight: 600 }}>Device: </span>
                  <span className="so-mono-cell" style={{ color: 'var(--so-secondary)' }}>
                    {inspectCmd.device?.serial ?? `#${inspectCmd.device_id}`}
                  </span>
                </span>
              </div>

              {/* Progress bar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
                <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: 'var(--so-muted)', letterSpacing: '0.05em' }}>
                  Diagnostic Suite:
                </span>
                <div
                  style={{
                    flex: 1,
                    maxWidth: 160,
                    height: 6,
                    borderRadius: 4,
                    background: 'var(--so-surface-mid, rgba(255,255,255,0.08))',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: '68%',
                      height: '100%',
                      background: 'var(--so-secondary)',
                      borderRadius: 4,
                    }}
                  />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--so-text)' }}>68%</span>
              </div>
            </div>

            {/* Terminal log area */}
            <div
              style={{
                height: 300,
                background: '#000d1a',
                overflowY: 'auto',
                padding: '14px 18px',
                fontFamily: "'JetBrains Mono', 'Fira Mono', 'Cascadia Code', monospace",
                fontSize: 12,
                lineHeight: 1.75,
                color: '#4ae176',
              }}
            >
              {MOCK_LOG_LINES.map((line, i) => (
                <div key={i} style={{ whiteSpace: 'pre' }}>
                  {line}
                </div>
              ))}
              <div style={{ display: 'inline-block', width: 8, height: 14, background: '#4ae176', verticalAlign: 'middle', animation: 'blink 1s step-end infinite', marginLeft: 2 }} />
            </div>

            {/* Footer */}
            <div
              style={{
                padding: '14px 24px',
                background: 'var(--so-surface-low)',
                display: 'flex',
                justifyContent: 'flex-end',
                borderRadius: '0 0 8px 8px',
              }}
            >
              <Button type="primary" onClick={() => setInspectCmd(null)} style={{ background: 'var(--so-primary)' }}>
                Close Inspection
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
