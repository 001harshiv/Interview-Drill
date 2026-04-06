import React from 'react';
import { ArrowRight, Play, CheckCircle2, TrendingUp, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LandingPage({ user }) {
  return (
    <div className="container flex-col" style={{ gap: '80px', alignItems: 'center' }}>
      
      {/* Hero Section */}
      <section style={{ textAlign: 'center', maxWidth: '800px', marginTop: '60px' }}>
        <h1 style={{ fontSize: '4rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px', letterSpacing: '-1px' }}>
          Ace Every Interview <br/>
          <span className="gradient-text" style={{ fontStyle: 'italic', paddingRight: '10px' }}>With AI-Powered Practice</span>
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px' }}>
          Get real-time feedback, smart scoring, and personalized improvement tips — all powered by advanced AI algorithms.
        </p>
        <div className="flex-center" style={{ gap: '16px' }}>
          <Link to={user ? "/dashboard" : "/login"} className="button-primary" style={{ padding: '14px 32px', fontSize: '1.1rem' }}>
            {user ? "Go to Dashboard" : "Try Free Interview"} <ArrowRight size={20} />
          </Link>
          <Link to="/interview" className="button-outline" style={{ padding: '14px 32px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'white' }}>
            <Play size={20} /> Live Interview
          </Link>
        </div>
      </section>

      {/* Floating Dashboard Mockup */}
      <section style={{ width: '100%', maxWidth: '1000px', position: 'relative' }}>
        <div className="glass-panel" style={{ padding: '24px', display: 'grid', gridTemplateColumns: '250px 1fr', gap: '24px', minHeight: '500px', background: 'rgba(15, 23, 42, 0.6)' }}>
          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderRight: '1px solid var(--glass-border)', paddingRight: '24px' }}>
            {['Dashboard', 'Mock Interviews', 'Feedback', 'Analytics', 'Settings'].map((item, i) => (
              <div key={item} style={{ padding: '10px 16px', borderRadius: '8px', background: i === 0 ? 'rgba(255,255,255,0.05)' : 'transparent', color: i === 0 ? 'var(--primary-accent)' : 'var(--text-muted)', fontSize: '0.9rem', cursor: 'pointer', transition: '0.2s', borderLeft: i === 0 ? '2px solid var(--primary-accent)' : '2px solid transparent' }}>
                {item}
              </div>
            ))}
          </div>

          {/* Main Content Area Mockup */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="flex-between" style={{ gap: '24px' }}>
              <div className="glass-panel" style={{ flex: 1, padding: '24px', background: 'rgba(255,255,255,0.02)' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>Interview Performance Score</p>
                <div className="flex-between">
                  <div style={{ fontSize: '3.5rem', fontWeight: 700 }}>85<span style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>%</span></div>
                  {/* Mock circular progress */}
                  <div style={{ width: '80px', height: '80px', borderRadius: '50%', border: '6px solid var(--glass-border)', borderTopColor: 'var(--primary-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>85%</span>
                  </div>
                </div>
              </div>
              <div className="glass-panel" style={{ flex: 1, padding: '24px', background: 'rgba(255,255,255,0.02)' }}>
                 <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>AI Analysis Sentiments</p>
                 <div className="flex-between" style={{ padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.9rem' }}>Confidence</span>
                    <span style={{ color: '#4ade80' }}>High</span>
                 </div>
                 <div className="flex-between" style={{ padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                    <span style={{ fontSize: '0.9rem' }}>Technical Accuracy</span>
                    <span style={{ color: '#fbbf24' }}>Medium</span>
                 </div>
              </div>
            </div>

            <div className="glass-panel" style={{ flex: 1, padding: '24px', background: 'rgba(255,255,255,0.02)' }}>
               <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Latest Interview Feedback</h3>
               <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                 <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}><CheckCircle2 color="#4ade80" size={16}/> Maintain good eye contact structure.</li>
                 <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}><CheckCircle2 color="#4ade80" size={16}/> Used STAR method for behavioral question.</li>
                 <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}><TrendingUp color="#38bdf8" size={16}/> Could improve optimization knowledge in React.</li>
               </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="flex-between" style={{ width: '100%', maxWidth: '900px', borderTop: '1px solid var(--glass-border)', paddingTop: '40px' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px' }}>10,000+</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Mock Interviews</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px' }}>4.8/5</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Average Rating</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px' }}>92%</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Confidence Boost</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px' }}>35+</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Industries Covered</p>
        </div>
      </section>
      
    </div>
  );
}
