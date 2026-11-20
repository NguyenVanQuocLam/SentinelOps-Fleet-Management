import { Breadcrumb } from 'antd'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export type Crumb = { label: string; to?: string }

type PageHeaderProps = {
  title: string
  description?: string
  crumbs?: Crumb[]
  extra?: ReactNode
}

export function PageHeader({ title, description, crumbs, extra }: PageHeaderProps) {
  return (
    <header className="so-page-header">
      <div>
        {crumbs && crumbs.length > 0 ? (
          <Breadcrumb
            items={crumbs.map((crumb) => ({
              title: crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : crumb.label,
            }))}
          />
        ) : null}
        <h1>{title}</h1>
        {description ? <p className="so-muted">{description}</p> : null}
      </div>
      {extra ? <div>{extra}</div> : null}
    </header>
  )
}
