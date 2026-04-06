import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Activity, Star, Clock } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="container">
      <div className="flex-between" style={{ marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Welcome back, <span className="gradient-text">Alex</span></h1>
          <p style={{ color: 'var(--text-muted)' }}>Here is your interview preparation overview.</p>
        </div>
        <button className="button-primary" onClick={() => navigate('/interview')} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Play size={18} fill="currentColor"/> Start New Interview
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '40px' }}>
         <div className="glass-panel" style={{ padding: '24px' }}>
           <div className="flex-between" style={{ marginBottom: '16px' }}>
             <span style={{ color: 'var(--text-muted)' }}>Average Score</span>
             <Activity color="var(--primary-accent)" />
           </div>
           <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>82%</div>
         </div>
         <div className="glass-panel" style={{ padding: '24px' }}>
           <div className="flex-between" style={{ marginBottom: '16px' }}>
             <span style={{ color: 'var(--text-muted)' }}>Interviews Completed</span>
             <Clock color="#a855f7" />
           </div>
           <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>12</div>
         </div>
         <div className="glass-panel" style={{ padding: '24px' }}>
           <div className="flex-between" style={{ marginBottom: '16px' }}>
             <span style={{ color: 'var(--text-muted)' }}>Skill Level</span>
             <Star color="#eab308" />
           </div>
           <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>Advanced</div>
         </div>
      </div>

      <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Recent Mock Interviews</h2>
      <div className="glass-panel" style={{ padding: '24px' }}>
         <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
           <span>Topic / Role</span>
           <span>Date</span>
           <span>Score</span>
         </div>
         <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', paddingTop: '16px', alignItems: 'center' }}>
           <div style={{ fontWeight: 500 }}>Frontend Dev - React</div>
           <div style={{ color: 'var(--text-muted)' }}>Oct 24, 2023</div>
           <div><span style={{ background: 'rgba(74, 222, 128, 0.1)', color: '#4ade80', padding: '4px 12px', borderRadius: '16px', fontSize: '0.9rem' }}>85%</span></div>
         </div>
         <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', paddingTop: '16px', alignItems: 'center' }}>
           <div style={{ fontWeight: 500 }}>System Design - Basics</div>
           <div style={{ color: 'var(--text-muted)' }}>Oct 20, 2023</div>
           <div><span style={{ background: 'rgba(250, 204, 21, 0.1)', color: '#facc15', padding: '4px 12px', borderRadius: '16px', fontSize: '0.9rem' }}>70%</span></div>
         </div>
      </div>
    </div>
  );
}
