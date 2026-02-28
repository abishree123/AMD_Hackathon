// Index redirects to Dashboard (entry point)
import { Navigate } from 'react-router-dom';
export default function Index() {
  return <Navigate to="/" replace />;
}
