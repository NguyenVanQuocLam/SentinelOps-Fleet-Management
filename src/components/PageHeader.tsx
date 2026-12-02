import { Breadcrumb } from 'antd'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export type Crumb = { label: string; to?: string }

type PageHeaderProps = {
  title: string
  description?: string
  crumbs?: Crumb[]
  extra?: ReactNode
  clusterTag?: string
}

export function PageHeader({
  title,
  description,
  crumbs,
  extra,
  clusterTag = 'CLUSTER-PROD-01',
}: PageHeaderProps) {
  return (
    <div className="so-sub-header">
      <div className="so-sub-header-info">
        {crumbs && crumbs.length > 0 ? (
          <div style={{ marginBottom: 4 }}>
            <Breadcrumb
              items={crumbs.map((crumb) => ({
                title: crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : crumb.label,
              }))}
            />
          </div>
        ) : null}
        <div className="so-sub-header-title-row">
          <h1>{title}</h1>
          {clusterTag ? <span className="so-cluster-tag">{clusterTag}</span> : null}
        </div>
        {description ? <p>{description}</p> : null}
      </div>
      {extra ? <div className="so-sub-header-actions">{extra}</div> : null}
    </div>
  )
}
