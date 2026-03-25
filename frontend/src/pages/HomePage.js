import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Brain, FileText, Map, Briefcase,
  Sparkles, ArrowRight, Star, Users, 
  CheckCircle, Zap, Shield, TrendingUp
} from 'lucide-react';
import './HomePage.css';

const features = [
  {
    icon: Brain,
    title: 'AI Career Counselor',
    description: 'Get personalized career guidance powered by advanced AI. Ask anything about your career path, industry trends, or skill development.',
    badge: 'Smart Guidance',
    color: 'blue',
    link: '/chat'
  },
  {
    icon: FileText,
    title: 'Smart Resume Builder',
    description: 'Build ATS-optimized resumes with multiple templates. Get AI feedback, keyword suggestions, and one-click PDF export.',
    badge: 'ATS Optimized',
    color: 'purple',
    link: '/resume-builder'
  },
  {
    icon: Map,
    title: 'Career Roadmap',
    description: 'Generate a personalized step-by-step roadmap from where you are to where you want to be, with timelines and resources.',
    badge: 'Personalized',
    color: 'teal',
    link: '/career-roadmap'
  },
  {
    icon: Briefcase,
    title: 'Interview Prep',
    description: 'Practice with AI-generated questions tailored to your target role. Get model answers and expert tips for every question.',
    badge: 'Role-specific',
    color: 'amber',
    link: '/interview-prep'
  }
];

const stats = [
  { value: '4', label: 'Core AI Features' },
  { value: '100%', label: 'Free to Use' },
  { value: '4', label: 'Resume Templates' },
  { value: '15+', label: 'Industries Covered' }
];

const highlights = [
  {
    icon: '🎯',
    title: 'Personalized Guidance',
    text: 'Get career advice tailored specifically to your background, skills, and goals — not generic tips.'
  },
  {
    icon: '📄',
    title: 'ATS-Ready Resumes',
    text: 'Build resumes that pass automated screening systems and catch the attention of real recruiters.'
  },
  {
    icon: '🗺️',
    title: 'Clear Roadmaps',
    text: 'Stop guessing what to do next. Get a step-by-step plan with timelines, resources, and milestones.'
  }
];

export default function HomePage() {
  const heroRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero" ref={heroRef}>
        <div className="hero-bg">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-orb hero-orb-3" />
          <div className="hero-grid" />
        </div>

        <div className="container hero-content">
          <div className="hero-badge fade-in">
            <Sparkles size={14} />
            <span>AI-Powered Career Platform — Built for the modern job seeker</span>
          </div>

          <h1 className="hero-title fade-in">
            Your AI-Powered
            <br />
            <span className="title-gradient">Career Navigator</span>
          </h1>

          <p className="hero-subtitle fade-in">
            Get personalized career guidance, build stunning resumes, and land your dream job
            with the world's most intelligent career platform.
          </p>

          <div className="hero-actions fade-in">
            <Link to="/chat" className="btn btn-primary btn-lg">
              <Sparkles size={18} />
              Start AI Chat
              <ArrowRight size={16} />
            </Link>
            <Link to="/resume-builder" className="btn btn-ghost btn-lg">
              <FileText size={18} />
              Build Resume
            </Link>
          </div>

          <div className="hero-trust fade-in">
            <div className="trust-stars">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />
              ))}
            </div>
            <span>Smart career decisions start here</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((s, i) => (
              <div key={i} className="stat-card animate-on-scroll">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <div className="eyebrow"><Zap size={12} /> Core Features</div>
            <h2>Everything You Need to <span className="title-gradient">Succeed</span></h2>
            <p>Four powerful AI tools designed to accelerate every stage of your career journey.</p>
          </div>

          <div className="features-grid">
            {features.map(({ icon: Icon, title, description, badge, color, link }, i) => (
              <Link to={link} key={i} className={`feature-card feature-card-${color} animate-on-scroll`}
                style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="feature-icon-wrap">
                  <Icon size={24} />
                </div>
                <div className="feature-badge">{badge}</div>
                <h3>{title}</h3>
                <p>{description}</p>
                <div className="feature-cta">
                  Explore <ArrowRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <div className="eyebrow"><CheckCircle size={12} /> How It Works</div>
            <h2>Get Started in <span className="title-gradient">3 Simple Steps</span></h2>
          </div>
          <div className="steps-grid">
            {[
              { num: '01', title: 'Tell us about yourself', desc: 'Share your current background, skills, and career goals with our AI.' },
              { num: '02', title: 'Get personalized insights', desc: 'Receive tailored recommendations, roadmaps, and actionable career advice.' },
              { num: '03', title: 'Take action & grow', desc: 'Build your resume, prep for interviews, and track your career progress.' }
            ].map((step, i) => (
              <div key={i} className="step-card animate-on-scroll" style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="step-num">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why CareerAI */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <div className="eyebrow"><Users size={12} /> Why CareerAI</div>
            <h2>Built to Help You <span className="title-gradient">Grow Faster</span></h2>
          </div>
          <div className="testimonials-grid">
            {highlights.map((h, i) => (
              <div key={i} className="testimonial-card animate-on-scroll">
                <div style={{ fontSize: 40, marginBottom: 16 }}>{h.icon}</div>
                <h3 style={{ fontSize: 18, marginBottom: 10 }}>{h.title}</h3>
                <p className="testimonial-text">{h.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card animate-on-scroll">
            <div className="cta-orb" />
            <div className="eyebrow" style={{ justifyContent: 'center', marginBottom: '16px' }}>
              <TrendingUp size={12} /> Start Today — It's Free
            </div>
            <h2>Ready to Transform <span className="title-gradient">Your Career?</span></h2>
            <p>Your next career move starts with the right guidance. Let AI do the heavy lifting.</p>
            <div className="cta-actions">
              <Link to="/chat" className="btn btn-primary btn-lg">
                <Brain size={18} />
                Chat with CareerAI
                <ArrowRight size={16} />
              </Link>
              <Link to="/resume-builder" className="btn btn-ghost btn-lg">
                Build Free Resume
              </Link>
            </div>
            <div className="cta-features">
              {['No signup required', 'Free to use', 'Instant results', 'AI-powered'].map((f, i) => (
                <div key={i} className="cta-feature">
                  <CheckCircle size={14} /> {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
