import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, KeyRound, ShieldCheck, Ticket, UserPlus } from 'lucide-react';
import './LandingPage.css';

const WORDS = ['Concerts.', 'Conferences.', 'Sports.', 'Theatre.'];

const LandingPage = () => {
  const [currentWord, setCurrentWord] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWord((prev) => (prev + 1) % WORDS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="landing-page">
      {/* Ambient Background Accents */}
      <div className="landing-glow-wrapper">
        <div className="landing-glow-top" />
        <div className="landing-glow-bottom" />
      </div>

      {/* Navbar */}
      <nav className="landing-nav">
        <Link to="/" className="landing-brand">
          <div className="landing-brand-icon-wrap">
            <Ticket className="landing-brand-icon" />
          </div>
          <span className="landing-brand-title">StagePass</span>
        </Link>

        <Link to="/admin/login" className="landing-admin-link">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Admin Portal</span>
        </Link>
      </nav>

      {/* Hero Section */}
      <main className="landing-hero">
        <div className="landing-badge">
          <CalendarCheck className="h-3.5 w-3.5" />
          <span>Live Event Ticketing Platform</span>
        </div>

        <h1 className="landing-heading">
          <span className="block">Book Unforgettable</span>
          <span key={currentWord} className="landing-word-rotator">
            {WORDS[currentWord]}
          </span>
        </h1>

        <p className="landing-subtitle">
          Discover upcoming live experiences, reserve seats in seconds with transparent pricing, and
          manage or cancel your bookings anytime from one clean dashboard.
        </p>

        {/* Primary CTAs */}
        <div className="landing-cta-group">
          <Link to="/login" className="landing-cta-primary">
            <KeyRound className="h-4 w-4" />
            <span>Sign In</span>
          </Link>

          <Link to="/register" className="landing-cta-secondary">
            <UserPlus className="h-4 w-4 text-[#83D7EA]" />
            <span>Create Account</span>
            <ArrowRight className="landing-cta-arrow" />
          </Link>
        </div>

        {/* Highlights Bar */}
        <div className="landing-highlights">
          <div className="landing-highlight-card">
            <p className="landing-highlight-title">Real-Time Seats</p>
            <p className="landing-highlight-desc">Instant availability &amp; seat locking</p>
          </div>
          <div className="landing-highlight-card">
            <p className="landing-highlight-title">Smart Search</p>
            <p className="landing-highlight-desc">Filter by venue, category, date &amp; price</p>
          </div>
          <div className="landing-highlight-card">
            <p className="landing-highlight-title">Easy Cancellations</p>
            <p className="landing-highlight-desc">Cancel anytime before the event starts</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <p className="landing-footer-text">© 2026 StagePass • Event Ticket Booking System</p>
      </footer>
    </div>
  );
};

export default LandingPage;
