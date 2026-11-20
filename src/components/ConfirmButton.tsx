import { App, Button } from 'antd'
import type { ReactNode } from 'react'

type ConfirmButtonProps = {
  title: string
  description: string
  onConfirm: () => void | Promise<unknown>
  children: ReactNode
  disabled?: boolean
  danger?: boolean
  ariaLabel?: string
}

export function ConfirmButton({
  title,
  description,
  onConfirm,
  children,
  disabled,
  danger,
  ariaLabel,
}: ConfirmButtonProps) {
  const { modal } = App.useApp()
  return (
    <Button
      danger={danger}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={() => {
        modal.confirm({
          title,
          content: description,
          okText: 'Confirm',
          cancelText: 'Cancel',
          okButtonProps: { danger },
          onOk: () => onConfirm(),
        })
      }}
    >
      {children}
    </Button>
  )
}
