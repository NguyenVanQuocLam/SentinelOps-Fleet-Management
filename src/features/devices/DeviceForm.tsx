import { App, Button, Drawer, Form, Input, InputNumber, Select } from 'antd'
import { useEffect } from 'react'
import { DEVICE_STATUSES, DEVICE_TYPES } from '@/constants/fleet'
import { useCreateDevice, useSites, useUpdateDevice } from '@/hooks/useFleet'
import type { Device, DeviceWrite } from '@/types/fleet'
import { ApiError } from '@/utils/errors'
import { enumOptions } from '@/utils/format'

type DeviceFormProps = {
  open: boolean
  device?: Device | null
  onClose: () => void
}

export function DeviceForm({ open, device, onClose }: DeviceFormProps) {
  const [form] = Form.useForm<DeviceWrite>()
  const { message } = App.useApp()
  const sites = useSites({ limit: 100, sort: 'name', fields: 'id,code,name' })
  const create = useCreateDevice()
  const update = useUpdateDevice()
  const pending = create.isPending || update.isPending

  useEffect(() => {
    if (!open) return
    form.setFieldsValue({
      serial: device?.serial,
      name: device?.name ?? undefined,
      type: device?.type,
      model: device?.model ?? undefined,
      site_id: device?.site_id,
      firmware: device?.firmware ?? undefined,
      status: device?.status,
      battery_pct: device?.battery_pct ?? undefined,
      rssi_dbm: device?.rssi_dbm ?? undefined,
      ip: device?.ip ?? undefined,
      mac: device?.mac ?? undefined,
    })
  }, [device, form, open])

  const onFinish = (values: DeviceWrite) => {
    const done = () => {
      message.success(device ? 'Device updated for this browser session.' : 'Device created for this browser session.')
      onClose()
    }
    const fail = (error: unknown) => {
      if (error instanceof ApiError && error.details?.length) {
        const setFieldErrors = form.setFields as (
          fields: Array<{ name: (string | number)[]; errors?: string[] }>,
        ) => void
        setFieldErrors(
          error.details
            .filter((detail) => detail.field)
            .map((detail) => ({ name: detail.field!.split('.'), errors: [detail.message] })),
        )
      }
      message.error(error instanceof ApiError ? error.message : 'Could not save the device.')
    }
    if (device) {
      update.mutate({ id: device.id, body: values }, { onSuccess: done, onError: fail })
      return
    }
    create.mutate(values, { onSuccess: done, onError: fail })
  }

  return (
    <Drawer
      title={device ? 'Edit device' : 'New device'}
      open={open}
      onClose={onClose}
      destroyOnHidden
      extra={
        <Button type="primary" loading={pending} onClick={() => form.submit()} aria-label="Save device">
          Save
        </Button>
      }
    >
      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false} disabled={pending}>
        <Form.Item label="Serial" name="serial" rules={[{ required: true, message: 'Enter a serial.' }]}>
          <Input aria-label="Serial" />
        </Form.Item>
        <Form.Item label="Name" name="name">
          <Input aria-label="Device name" />
        </Form.Item>
        <Form.Item label="Type" name="type" rules={[{ required: true, message: 'Choose a type.' }]}>
          <Select aria-label="Device type" options={enumOptions(DEVICE_TYPES)} />
        </Form.Item>
        <Form.Item label="Model" name="model">
          <Input aria-label="Model" />
        </Form.Item>
        <Form.Item label="Site" name="site_id" rules={[{ required: true, message: 'Choose a site.' }]}>
          <Select
            aria-label="Site"
            showSearch
            optionFilterProp="label"
            loading={sites.isLoading}
            options={(sites.data?.data ?? []).map((site) => ({
              value: site.id,
              label: `${site.code} · ${site.name}`,
            }))}
          />
        </Form.Item>
        <Form.Item label="Firmware" name="firmware">
          <Input aria-label="Firmware" />
        </Form.Item>
        <Form.Item label="Status" name="status">
          <Select aria-label="Device status" allowClear options={enumOptions(DEVICE_STATUSES)} />
        </Form.Item>
        <Form.Item label="Battery %" name="battery_pct">
          <InputNumber aria-label="Battery percent" min={0} max={100} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="RSSI dBm" name="rssi_dbm">
          <InputNumber aria-label="RSSI" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="IP" name="ip">
          <Input aria-label="IP address" />
        </Form.Item>
        <Form.Item label="MAC" name="mac">
          <Input aria-label="MAC address" />
        </Form.Item>
      </Form>
    </Drawer>
  )
}
