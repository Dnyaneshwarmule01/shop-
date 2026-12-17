import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { ROUTE_PATHS } from '../routes/routePaths';

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <h1 className="text-4xl font-bold text-slate-900">404</h1>
      <p className="mt-2 text-sm text-slate-600">The page you are looking for does not exist.</p>
      <Link to={ROUTE_PATHS.DASHBOARD} className="mt-5">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  );
}

export default NotFoundPage;
