import { App, Button, Drawer, Form, Input, InputNumber, Select } from 'antd'
import { useEffect } from 'react'
import { SITE_KINDS, SITE_STATUSES } from '@/constants/fleet'
import { useCreateSite, useUpdateSite } from '@/hooks/useFleet'
import type { Site, SiteWrite } from '@/types/fleet'
import { ApiError } from '@/utils/errors'
import { enumOptions } from '@/utils/format'

type SiteFormProps = {
  open: boolean
  site?: Site | null
  onClose: () => void
}

export function SiteForm({ open, site, onClose }: SiteFormProps) {
  const [form] = Form.useForm<SiteWrite>()
  const { message } = App.useApp()
  const create = useCreateSite()
  const update = useUpdateSite()
  const pending = create.isPending || update.isPending

  useEffect(() => {
    if (!open) return
    form.setFieldsValue({
      code: site?.code,
      name: site?.name,
      kind: site?.kind,
      status: site?.status ?? 'active',
      timezone: site?.timezone ?? undefined,
      lat: site?.lat ?? undefined,
      lon: site?.lon ?? undefined,
      address: site?.address ?? undefined,
    })
  }, [form, open, site])

  const onFinish = (values: SiteWrite) => {
    const done = () => {
      message.success(site ? 'Site updated for this browser session.' : 'Site created for this browser session.')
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
            .map((detail) => ({
              name: detail.field!.split('.'),
              errors: [detail.message],
            })),
        )
      }
      message.error(error instanceof ApiError ? error.message : 'Could not save the site.')
    }
    if (site) {
      update.mutate({ id: site.id, body: values }, { onSuccess: done, onError: fail })
      return
    }
    create.mutate(values, { onSuccess: done, onError: fail })
  }

  return (
    <Drawer
      title={site ? 'Edit site' : 'New site'}
      open={open}
      onClose={onClose}
      destroyOnHidden
      extra={
        <Button type="primary" loading={pending} onClick={() => form.submit()} aria-label="Save site">
          Save
        </Button>
      }
    >
      <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false} disabled={pending}>
        <Form.Item label="Code" name="code" rules={[{ required: true, message: 'Enter a site code.' }]}>
          <Input aria-label="Site code" />
        </Form.Item>
        <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Enter a site name.' }]}>
          <Input aria-label="Site name" />
        </Form.Item>
        <Form.Item label="Kind" name="kind">
          <Select aria-label="Site kind" allowClear options={enumOptions(SITE_KINDS)} />
        </Form.Item>
        <Form.Item label="Status" name="status">
          <Select aria-label="Site status" options={enumOptions(SITE_STATUSES)} />
        </Form.Item>
        <Form.Item label="Timezone" name="timezone">
          <Input aria-label="Timezone" placeholder="America/Denver" />
        </Form.Item>
        <Form.Item label="Latitude" name="lat">
          <InputNumber aria-label="Latitude" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Longitude" name="lon">
          <InputNumber aria-label="Longitude" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Address line" name={['address', 'line1']}>
          <Input aria-label="Address line" />
        </Form.Item>
        <Form.Item label="City" name={['address', 'city']}>
          <Input aria-label="City" />
        </Form.Item>
        <Form.Item label="Region" name={['address', 'region']}>
          <Input aria-label="Region" />
        </Form.Item>
        <Form.Item label="Postal code" name={['address', 'postal_code']}>
          <Input aria-label="Postal code" />
        </Form.Item>
        <Form.Item label="Country" name={['address', 'country']}>
          <Input aria-label="Country" />
        </Form.Item>
      </Form>
    </Drawer>
  )
}
