import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import './ErrorPage.css';

const ErrorPage = () => {
  return (
    <div className="error-page">
      <div className="error-glow-wrapper">
        <div className="error-glow-orb" />
      </div>

      <div className="error-card">
        <div className="error-icon-wrap">
          <AlertTriangle className="error-icon" />
        </div>
        <h1 className="error-code">404</h1>
        <h2 className="error-heading">Page Not Found</h2>
        <p className="error-message">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>

        <Link to="/" className="error-home-link">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;
