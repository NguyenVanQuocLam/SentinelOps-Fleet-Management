import type { CommandAction, CommandWrite } from '@/types/fleet'

export type CommandDraft = {
  deviceId?: number
  action?: CommandAction
  reportInterval?: number
  firmwareVersion?: string
}

export function validateCommand(draft: CommandDraft): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!draft.deviceId) errors.deviceId = 'Select a device.'
  if (!draft.action) errors.action = 'Select a command.'
  if (draft.action === 'set_config') {
    if (
      draft.reportInterval === undefined ||
      !Number.isInteger(draft.reportInterval) ||
      draft.reportInterval <= 0
    ) {
      errors.reportInterval = 'Enter a positive whole number of seconds.'
    }
  }
  if (draft.action === 'update_firmware') {
    if (!draft.firmwareVersion?.trim()) {
      errors.firmwareVersion = 'Enter the firmware version reported by the device family.'
    }
  }
  return errors
}

export function commandPayload(draft: CommandDraft, issuedBy: string): CommandWrite {
  const params: Record<string, string | number | boolean> | undefined =
    draft.action === 'set_config' && draft.reportInterval
      ? { report_interval_s: draft.reportInterval }
      : draft.action === 'update_firmware' && draft.firmwareVersion
        ? { version: draft.firmwareVersion.trim() }
        : undefined

  return {
    device_id: draft.deviceId as number,
    action: draft.action as CommandAction,
    params,
    issued_by: issuedBy,
  }
}

export function alertStatusPatch(
  status: 'acknowledged' | 'resolved',
  actor: string,
): { status: 'acknowledged' | 'resolved'; acknowledged_by?: string } {
  if (status === 'acknowledged') {
    return { status, acknowledged_by: actor }
  }
  return { status }
}
