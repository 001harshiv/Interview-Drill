import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Activity, Star, Clock } from 'lucide-react';
import { auth } from '../lib/firebase';

export default function Dashboard() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async (uid) => {
      try {
        const res = await fetch(`http://localhost:5000/api/interview/history/${uid}`);
        const data = await res.json();
        if (data.interviews) {
           setInterviews(data.interviews);
        }
      } catch(e) {
        console.error("Failed to fetch history", e);
      } finally {
        setLoading(false);
      }
    };
    
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        fetchHistory(user.uid);
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const totalInterviews = interviews.length;
  const avgScore = totalInterviews > 0 
    ? Math.round(interviews.reduce((acc, curr) => acc + (curr.score || 0), 0) / totalInterviews)
    : 0;

  return (
    <div className="container">
      <div className="flex-between" style={{ marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Welcome back, <span className="gradient-text">{auth.currentUser?.displayName || 'Candidate'}</span></h1>
          <p style={{ color: 'var(--text-muted)' }}>Here is your live interview preparation overview.</p>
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
           <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>{loading ? '--' : avgScore}<span style={{fontSize: '1.2rem', color: 'var(--text-muted)'}}>%</span></div>
         </div>
         <div className="glass-panel" style={{ padding: '24px' }}>
           <div className="flex-between" style={{ marginBottom: '16px' }}>
             <span style={{ color: 'var(--text-muted)' }}>Interviews Completed</span>
             <Clock color="#a855f7" />
           </div>
           <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>{loading ? '--' : totalInterviews}</div>
         </div>
         <div className="glass-panel" style={{ padding: '24px' }}>
           <div className="flex-between" style={{ marginBottom: '16px' }}>
             <span style={{ color: 'var(--text-muted)' }}>Skill Level</span>
             <Star color="#eab308" />
           </div>
           <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>{avgScore > 80 ? 'Advanced' : avgScore > 50 ? 'Intermediate' : 'Beginner'}</div>
         </div>
      </div>

      <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Recent Mock Interviews</h2>
      <div className="glass-panel" style={{ padding: '24px' }}>
         <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
           <span>Topic / Role</span>
           <span>Date</span>
           <span>Score</span>
         </div>
         
         {loading ? (
             <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading history...</div>
         ) : interviews.length === 0 ? (
             <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No interviews completed yet. Start your first one!</div>
         ) : (
            interviews.map(inv => (
              <div key={inv._id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', paddingTop: '16px', alignItems: 'center' }}>
                <div style={{ fontWeight: 500 }}>{inv.role} - {inv.topic}</div>
                <div style={{ color: 'var(--text-muted)' }}>{new Date(inv.createdAt).toLocaleDateString()}</div>
                <div>
                   <span style={{ 
                      background: inv.score >= 80 ? 'rgba(74, 222, 128, 0.1)' : inv.score >= 50 ? 'rgba(250, 204, 21, 0.1)' : 'rgba(244, 63, 94, 0.1)', 
                      color: inv.score >= 80 ? '#4ade80' : inv.score >= 50 ? '#facc15' : '#f43f5e', 
                      padding: '4px 12px', borderRadius: '16px', fontSize: '0.9rem' 
                   }}>
                      {inv.score}%
                   </span>
                </div>
              </div>
            ))
         )}
      </div>
    </div>
  );
}
