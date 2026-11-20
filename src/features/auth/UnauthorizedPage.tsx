import { Button, Result } from 'antd'
import { Link } from 'react-router-dom'

export default function UnauthorizedPage() {
  return (
    <Result
      status="403"
      title="This role cannot open that page"
      subTitle="Frontend checks only hide the route. They are not production authorization."
      extra={
        <Link to="/dashboard">
          <Button type="primary">Back to overview</Button>
        </Link>
      }
    />
  )
}
