import { Button } from 'antd'
import { ArrowLeftOutlined, WarningOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="so-error-banner">
      <div className="so-error-icon-box">
        <WarningOutlined />
      </div>
      <span className="so-error-code">ERROR 404 // ROUTE_NOT_FOUND</span>
      <h1>Page not found</h1>
      <p>
        The requested operations endpoint or asset could not be located in this cluster session. Check the URL or return to the overview cockpit.
      </p>
      <Link to="/dashboard">
        <Button type="primary" icon={<ArrowLeftOutlined />}>
          Go to overview
        </Button>
      </Link>
    </div>
  )
}
