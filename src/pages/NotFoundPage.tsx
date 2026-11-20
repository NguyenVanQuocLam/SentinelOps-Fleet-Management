import { Button, Result } from 'antd'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <Result
      status="404"
      title="Page not found"
      extra={
        <Link to="/dashboard">
          <Button type="primary">Go to overview</Button>
        </Link>
      }
    />
  )
}
