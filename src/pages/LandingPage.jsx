import React from 'react';
import './LandingPage.css';
import { Link } from 'react-router-dom';

const Navbar = () => (
  <header className="navbar">
    <div className="container nav-content">
      <div className="brand">InterviewAI</div>
      <nav className="nav-links">
        <Link to="/auth">Login</Link>
        <a href="#">History</a>
        <a href="#">Credits</a>
      </nav>
      <div className="nav-actions">
        <span className="material-symbols-outlined text-variant" style={{ cursor: 'pointer' }}>notifications</span>
        <span className="material-symbols-outlined text-variant" style={{ cursor: 'pointer' }}>settings</span>
      </div>
    </div>
  </header>
);

const HeroSection = () => (
  <section className="hero container">
    <div className="hero-content">
      <div className="hero-badge">
        <span className="material-symbols-outlined text-tertiary">auto_awesome</span>
        <span className="text-tertiary">Advanced AI Model 4.0</span>
      </div>
      <h1 className="hero-title">
        Master Your Next Interview with <span>AI</span>
      </h1>
      <p className="text-variant" style={{ fontSize: '18px', maxWidth: '600px' }}>
        Experience hyper-realistic mock interviews powered by advanced machine learning. Get real-time feedback, personalized coaching, and build the confidence to land your dream role in a pressure-free environment.
      </p>
      <div className="hero-buttons">
        <Link to="/auth" className="btn btn-primary">
          Start Practicing <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
        <button className="btn btn-outline">
          View Demo <span className="material-symbols-outlined">play_circle</span>
        </button>
      </div>
    </div>

    <div className="ai-orb-container">
      <div className="ai-orb">
        <div className="ai-core"></div>
        <div className="ai-ripple ripple-1"></div>
        <div className="ai-ripple ripple-2"></div>
        <div className="ai-ripple ripple-3"></div>
      </div>
    </div>
  </section>
);

const FeaturesSection = () => (
  <section className="section container">
    <div className="section-header">
      <h2>Precision Engineering for Career Success</h2>
      <p className="text-variant">Our platform dissects every aspect of your performance to provide actionable insights.</p>
    </div>
    <div className="features-grid">
      <div className="glass-panel feature-card large">
        <div className="icon-box"><span className="material-symbols-outlined text-primary">psychology</span></div>
        <h3>Dynamic Question Generation</h3>
        <p className="text-variant">Our AI adapts in real-time, asking follow-up questions based on your responses, perfectly simulating the unpredictability of a real human interviewer.</p>
      </div>

      <div className="glass-panel feature-card">
        <div className="icon-box"><span className="material-symbols-outlined text-secondary">query_stats</span></div>
        <h3>Real-time Evaluation</h3>
        <p className="text-variant">Instant analysis of your pacing, tone, and keyword usage during the session.</p>
      </div>

      <div className="glass-panel feature-card">
        <div className="icon-box"><span className="material-symbols-outlined text-tertiary">assignment_turned_in</span></div>
        <h3>Personalized Feedback</h3>
        <p className="text-variant">Detailed post-interview reports highlighting strengths and areas for immediate improvement.</p>
      </div>

      <div className="glass-panel feature-card large" style={{ alignItems: 'center', textAlign: 'center', justifyContent: 'center' }}>
        <span className="material-symbols-outlined text-variant" style={{ fontSize: '48px' }}>lock</span>
        <h3>Secure & Private</h3>
        <p className="text-variant">Your practice sessions are encrypted and stored securely. We never share your data.</p>
      </div>
    </div>
  </section>
);

const PricingSection = () => (
  <section className="section container">
    <div className="section-header">
      <h2>Simple, Transparent Pricing</h2>
      <p className="text-variant">No hidden fees. No recurring subscriptions. Just the tools you need.</p>
    </div>

    <div className="pricing-grid">
      <div className="glass-panel pricing-card">
        <div>
          <h3>Free Tier</h3>
          <div className="price-tag">$0 <span className="text-variant" style={{ fontSize: '16px', fontWeight: 'normal' }}>/ forever</span></div>
          <p className="text-variant" style={{ marginTop: '16px' }}>Perfect for getting a feel for the platform.</p>
        </div>
        <ul className="pricing-list">
          <li><span className="material-symbols-outlined text-primary">check_circle</span> 3 Mock Interviews</li>
          <li><span className="material-symbols-outlined text-primary">check_circle</span> Basic Feedback Report</li>
          <li><span className="material-symbols-outlined text-primary">check_circle</span> Standard Question Bank</li>
        </ul>
        <Link to="/auth" className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>Get Started Free</Link>
      </div>

      <div className="glass-panel pricing-card premium-pricing">
        <div>
          <div className="hero-badge" style={{ borderColor: 'rgba(0, 219, 233, 0.3)', marginBottom: '16px' }}>
            <span className="text-tertiary" style={{ fontSize: '12px' }}>Recommended</span>
          </div>
          <h3>Lifetime Access</h3>
          <div className="price-tag">$99 <span className="text-variant" style={{ fontSize: '16px', fontWeight: 'normal' }}>/ one-time</span></div>
          <p className="text-tertiary" style={{ marginTop: '16px' }}>Everything you need to master any interview.</p>
        </div>
        <ul className="pricing-list">
          <li><span className="material-symbols-outlined text-tertiary">check_circle</span> Unlimited Mock Interviews</li>
          <li><span className="material-symbols-outlined text-tertiary">check_circle</span> Advanced AI Analytics</li>
          <li><span className="material-symbols-outlined text-tertiary">check_circle</span> Industry-Specific Scenarios</li>
        </ul>
        <Link to="/auth" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Unlock Lifetime Access</Link>
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="footer">
    <div className="container footer-content">
      <div>
        <div style={{ color: 'var(--secondary)', fontWeight: '500', marginBottom: '8px' }}>InterviewAI</div>
        <div className="text-variant" style={{ fontSize: '12px' }}>© 2026 InterviewAI. All rights reserved.</div>
      </div>
      <nav className="nav-links" style={{ gap: '16px' }}>
        <a href="#" style={{ fontSize: '12px' }}>Privacy Policy</a>
        <a href="#" style={{ fontSize: '12px' }}>Terms of Service</a>
      </nav>
    </div>
  </footer>
);

export default function LandingPage() {
  return (
    <div className="bg-grid-pattern">
      <Navbar />
      <main style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '64px', paddingBottom: '120px' }}>
        <HeroSection />
        <FeaturesSection />
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}