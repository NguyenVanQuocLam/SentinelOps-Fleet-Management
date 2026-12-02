import { Button } from 'antd'
import { ArrowLeftOutlined, LockOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'

export default function UnauthorizedPage() {
  return (
    <div className="so-error-banner">
      <div
        className="so-error-icon-box"
        style={{
          background: 'rgba(245, 158, 11, 0.1)',
          borderColor: 'rgba(245, 158, 11, 0.3)',
          color: 'var(--so-warning)',
        }}
      >
        <LockOutlined />
      </div>
      <span className="so-error-code" style={{ color: 'var(--so-warning)' }}>
        SECURITY 403 // INSUFFICIENT_PRIVILEGES
      </span>
      <h1>This role cannot open that page</h1>
      <p>
        Frontend checks only hide the route. They are not production authorization. Your current role does not have permission to access this operation.
      </p>
      <Link to="/dashboard">
        <Button type="primary" icon={<ArrowLeftOutlined />}>
          Back to overview
        </Button>
      </Link>
    </div>
  )
}
