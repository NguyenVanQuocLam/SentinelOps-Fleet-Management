import { App, Button, Input, InputNumber, Select } from 'antd'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '@/components/DataTable'
import { DeviceSelect } from '@/components/DeviceSelect'
import { FilterToolbar } from '@/components/FilterToolbar'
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

export default function CommandsPage() {
  const { message, modal } = App.useApp()
  const canSend = usePermission('commands:send')
  const issuedBy = useAuthStore((state) => state.user?.email ?? 'operator')
  const [draft, setDraft] = useState<CommandDraft>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<string>()
  const [action, setAction] = useState<string>()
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
        title: `Send ${labelize(draft.action)}?`,
        content: 'Reboot and firmware updates are marked disruptive in this demo.',
        okText: 'Confirm',
        cancelText: 'Cancel',
        onOk: () => submit(),
      })
      return
    }
    submit()
  }

  return (
    <section>
      <PageHeader
        title="Commands"
        description="Create returns acked when the simulated device is online, otherwise queued. There is no later status stream."
        crumbs={[{ label: 'Commands' }]}
      />
      {canSend ? (
        <form
          className="so-card"
          onSubmit={(event) => {
            event.preventDefault()
            if (!create.isPending) send()
          }}
        >
          <div className="so-toolbar">
            <div>
              <DeviceSelect
                ariaLabel="Command device"
                value={draft.deviceId}
                onChange={(deviceId) => setDraft((current) => ({ ...current, deviceId }))}
              />
              {errors.deviceId ? <div role="alert">{errors.deviceId}</div> : null}
            </div>
            <div>
              <Select
                aria-label="Command"
                placeholder="Command"
                style={{ minWidth: 180 }}
                value={draft.action}
                options={enumOptions(COMMAND_ACTIONS)}
                onChange={(value: CommandAction) =>
                  setDraft((current) => ({ ...current, action: value, reportInterval: undefined, firmwareVersion: undefined }))
                }
              />
              {errors.action ? <div role="alert">{errors.action}</div> : null}
            </div>
            {draft.action === 'set_config' ? (
              <div>
                <InputNumber
                  aria-label="Report interval seconds"
                  min={1}
                  placeholder="Seconds"
                  value={draft.reportInterval}
                  onChange={(value) =>
                    setDraft((current) => ({ ...current, reportInterval: typeof value === 'number' ? value : undefined }))
                  }
                />
                {errors.reportInterval ? <div role="alert">{errors.reportInterval}</div> : null}
              </div>
            ) : null}
            {draft.action === 'update_firmware' ? (
              <div>
                <Input
                  aria-label="Firmware version"
                  placeholder="Version"
                  value={draft.firmwareVersion}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, firmwareVersion: event.target.value }))
                  }
                />
                {errors.firmwareVersion ? <div role="alert">{errors.firmwareVersion}</div> : null}
              </div>
            ) : null}
            <Button type="primary" htmlType="submit" loading={create.isPending} aria-label="Send command">
              Send
            </Button>
          </div>
        </form>
      ) : (
        <p className="so-muted">Your role can review command history. Sending is limited to admin and operator.</p>
      )}
      <h2>History</h2>
      <FilterToolbar
        searchLabel="Search commands"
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
              aria-label="Command status"
              allowClear
              placeholder="Status"
              style={{ minWidth: 140 }}
              value={status}
              options={enumOptions(['queued', 'sent', 'acked', 'failed', 'expired'])}
              onChange={setStatus}
            />
            <Select
              aria-label="Command action"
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
        scroll={{ x: 860 }}
        onChange={paging.onChange}
        pagination={{
          current: paging.page,
          pageSize: paging.limit,
          total: history.data?.meta.total,
          showSizeChanger: true,
          pageSizeOptions: [20, 50, 100],
        }}
        columns={[
          { title: 'Action', dataIndex: 'action', key: 'action', sorter: true, render: (value: string) => labelize(value) },
          { title: 'Status', dataIndex: 'status', key: 'status', render: (value?: string) => <StatusBadge value={value} /> },
          {
            title: 'Device',
            render: (_, command) =>
              command.device ? (
                <Link to={`/devices/${command.device.id}`}>{command.device.serial}</Link>
              ) : (
                command.device_id
              ),
          },
          { title: 'By', dataIndex: 'issued_by', render: (value?: string | null) => value || '—' },
          {
            title: 'Result',
            dataIndex: 'result',
            render: (value?: Command['result']) => (value ? JSON.stringify(value) : '—'),
          },
          { title: 'Created', dataIndex: 'created_at', render: (value: string) => formatDateTime(value) },
        ]}
      />
    </section>
  )
}
