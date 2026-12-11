import { FormEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import './AuthCardLayout.css';

interface AuthCardLayoutProps {
  title: string;
  description: string;
  footerText: string;
  footerLinkText: string;
  footerLinkTo: string;
  buttonText: string;
  isLoading?: boolean;
  onSubmit: (e: FormEvent) => void;
  children: ReactNode;
}

export default function AuthCardLayout({
  title,
  description,
  footerText,
  footerLinkText,
  footerLinkTo,
  buttonText,
  isLoading = false,
  onSubmit,
  children,
}: AuthCardLayoutProps) {
  return (
    <div className="auth-page">
      {/* Ambient Palette Glows */}
      <div className="auth-glow-wrapper">
        <div className="auth-glow-top" />
        <div className="auth-glow-bottom" />
      </div>

      {/* Navbar */}
      <nav className="auth-nav">
        <Link to="/" className="auth-brand">
          <div className="auth-brand-icon-wrap">
            <Ticket className="auth-brand-icon" />
          </div>
          <span className="auth-brand-title">StagePass</span>
        </Link>
      </nav>

      {/* Elevated Form Card */}
      <main className="auth-main">
        <div className="auth-card-wrapper">
          <Card className="auth-card">
            <CardHeader className="auth-card-header">
              <CardTitle className="auth-card-title">{title}</CardTitle>
              <CardDescription className="auth-card-description">{description}</CardDescription>
              <div className="auth-card-footer-prompt">
                {footerText}{' '}
                <Link to={footerLinkTo} className="auth-card-footer-link">
                  {footerLinkText}
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmit}>
                <div className="auth-form-fields">{children}</div>
                <div className="auth-submit-footer">
                  <Button type="submit" disabled={isLoading} className="auth-submit-btn">
                    {buttonText}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
