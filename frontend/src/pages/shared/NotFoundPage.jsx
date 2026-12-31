import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';

export const NotFoundPage = () => (
  <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
    <p className="text-sm font-semibold text-brand-600">404</p>
    <h1 className="mt-2 text-3xl font-bold text-slate-900">Page not found</h1>
    <p className="mt-2 text-sm text-slate-600 max-w-md">
      The page you are looking for doesn&apos;t exist or has been moved.
    </p>
    <Link to="/" className="mt-6">
      <Button>Return Home</Button>
    </Link>
  </div>
);
