import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Edit2, Target, BarChart2, Zap, Clock, Award, Activity,
  FileText, Calendar, Trophy, Globe, Settings, LogOut, CheckCircle2 
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

export default function Profile({ user }) {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH DB STATISTICS
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        if (!user?.uid) return;
        const res = await fetch(`http://localhost:5000/api/interview/history/${user.uid}`);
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
    fetchHistory();
  }, [user]);

  const totalInterviews = interviews.length;
  const avgScore = totalInterviews > 0 
    ? Math.round(interviews.reduce((acc, curr) => acc + (curr.score || 0), 0) / totalInterviews)
    : 0;

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Error logging out", error);
    }
  };

  // Mock Data arrays for rendering
  const skills = [
    { name: 'DSA', progress: 65, color: '#f43f5e' },
    { name: 'Problem Solving', progress: 80, color: '#3b82f6' },
    { name: 'System Design', progress: 45, color: '#eab308' },
    { name: 'Communication', progress: 90, color: '#10b981' }
  ];

  // Generate mock heatmap blocks deterministically
  const renderHeatmap = () => {
    const blocks = [];
    for (let i = 0; i < 70; i++) {
      const active = (i * 7 + 13) % 10 > 5;
      const opacity = active ? (((i * 3) % 5) * 0.1 + 0.5) : 1;
      blocks.push(
        <div key={i} style={{
          width: '12px', height: '12px', borderRadius: '3px',
          background: active ? 'var(--primary-accent)' : 'rgba(255,255,255,0.05)',
          opacity: Math.max(opacity, 0.2) // Increased base opacity slightly
        }} />
      );
    }
    return blocks;
  };

  return (
    <div className="container" style={{ display: 'grid', gap: '24px', paddingTop: '20px' }}>
      
      {/* 1. Basic Info & 2. Career Goals Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Basic Info */}
        <div className="glass-panel" style={{ padding: '32px', display: 'flex', gap: '32px', alignItems: 'center' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(45deg, var(--bg-gradient-start), var(--primary-accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <User size={48} color="white" />
          </div>
          <div style={{ flex: 1 }}>
             <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>{user?.displayName || 'Candidate'}</h1>
             <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>{user?.email || 'Authenticated User'}</p>
             <p style={{ fontStyle: 'italic', background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: '8px', display: 'inline-block' }}>
               "Aspiring Software Engineer | Focused on DSA & Web Dev"
             </p>
          </div>
          <button className="button-outline"><Edit2 size={16} /> Edit</button>
        </div>

        {/* Career Goals */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 className="flex-center" style={{ gap: '8px', marginBottom: '16px', justifyContent: 'flex-start' }}>
             <Target color="#fbbf24" size={20} /> Career Goals
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
             "Preparing for FAANG-level interviews"
          </p>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
             <li><strong>Roles:</strong> Frontend Dev, SDE-1</li>
             <li><strong>Level:</strong> Fresher</li>
             <li><strong>Timeline:</strong> 3 Months</li>
          </ul>
        </div>
      </div>

      {/* 3. Performance Overview & 4. Skills Breakdown Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '24px' }}>
         {/* Performance Overview */}
         <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
           <BarChart2 color="#a855f7" size={32} style={{ margin: '0 auto 16px' }} />
           <h3 style={{ marginBottom: '24px' }}>Performance</h3>
           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px' }}>
                 <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{loading ? '--' : totalInterviews}</div>
                 <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Interviews</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px' }}>
                 <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#4ade80' }}>{loading ? '--' : avgScore}%</div>
                 <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Avg Score</div>
              </div>
           </div>
           <div style={{ marginTop: '24px', padding: '8px', background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', borderRadius: '8px', fontWeight: 600 }}>
             Global Tier: {avgScore >= 80 ? 'Master' : avgScore >= 50 ? 'Intermediate' : 'Beginner'}
           </div>
         </div>

         {/* Skills Breakdown */}
         <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 className="flex-center" style={{ gap: '8px', marginBottom: '24px', justifyContent: 'flex-start' }}>
               <Zap color="#eab308" size={20} /> Skills Breakdown
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
               {skills.map(skill => (
                  <div key={skill.name}>
                     <div className="flex-between" style={{ fontSize: '0.9rem', marginBottom: '8px' }}>
                        <span>{skill.name}</span>
                        <span style={{ color: skill.color }}>{skill.progress}%</span>
                     </div>
                     <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${skill.progress}%`, background: skill.color, borderRadius: '4px' }}></div>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </div>

      {/* Grid for multiple smaller widgets */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
         
         {/* 5. Interview History Dynamic List */}
         <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 className="flex-center" style={{ gap: '8px', marginBottom: '16px', justifyContent: 'flex-start' }}>
               <Clock color="#cbd5e1" size={20} /> History Log
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
               {loading ? (
                  <div style={{color: 'var(--text-muted)'}}>Syncing Cloud Data...</div>
               ) : interviews.length === 0 ? (
                  <div style={{color: 'var(--text-muted)'}}>No past records.</div>
               ) : (
                  interviews.slice(0, 4).map((h, i) => (
                     <div key={i} className="flex-between" style={{ paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <div>
                           <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{h.topic}</div>
                           <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(h.createdAt).toLocaleDateString()}</div>
                        </div>
                        <div style={{ fontWeight: 700, color: h.score >= 80 ? '#4ade80' : h.score >= 50 ? '#eab308' : '#f43f5e' }}>{h.score}%</div>
                     </div>
                  ))
               )}
            </div>
         </div>

         {/* 6. Practice Activity Heatmap */}
         <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 className="flex-center" style={{ gap: '8px', marginBottom: '16px', justifyContent: 'flex-start' }}>
               <Activity color="#4ade80" size={20} /> Activity Streak
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '16px' }}>7 Day Hot Streak 🔥</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '4px' }}>
               {renderHeatmap()}
            </div>
         </div>

         {/* 7. Resume & Portfolio */}
         <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 className="flex-center" style={{ gap: '8px', marginBottom: '16px', justifyContent: 'flex-start' }}>
               <FileText color="#f472b6" size={20} /> Resume
            </h3>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.2)' }}>
               <p style={{ fontSize: '0.9rem', marginBottom: '12px' }}>Resume_Latest_V6.pdf</p>
               <button className="button-outline" style={{ fontSize: '0.8rem' }}>Update Snapshot</button>
            </div>
         </div>

         {/* 8. Schedule & Goals */}
         <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 className="flex-center" style={{ gap: '8px', marginBottom: '16px', justifyContent: 'flex-start' }}>
               <Calendar color="#38bdf8" size={20} /> Schedule
            </h3>
            <div style={{ padding: '16px', background: 'rgba(56, 189, 248, 0.1)', borderLeft: '4px solid #38bdf8', borderRadius: '4px' }}>
               <strong style={{ display: 'block', fontSize: '0.9rem' }}>Next System Design Round</strong>
               <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Tomorrow @ 7:00 PM</span>
            </div>
         </div>

         {/* 9. Achievements & 10. Ranking Row split inside column */}
         <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
               <h3 className="flex-center" style={{ gap: '8px', marginBottom: '12px', justifyContent: 'flex-start' }}>
                  <Award color="#fbbf24" size={20} /> Milestones
               </h3>
               <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', textAlign: 'center', fontSize: '0.8rem' }}>🏆 Top Tier</div>
                  <div style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', textAlign: 'center', fontSize: '0.8rem' }}>🔥 {totalInterviews} Done</div>
               </div>
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '24px' }}>
               <h3 className="flex-center" style={{ gap: '8px', marginBottom: '12px', justifyContent: 'flex-start' }}>
                  <Globe color="#10b981" size={20} /> Global Rank
               </h3>
               <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>#42 <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 400 }}>this week</span></div>
            </div>
         </div>

         {/* 11. Settings & Logout */}
         <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
               <h3 className="flex-center" style={{ gap: '8px', marginBottom: '16px', justifyContent: 'flex-start' }}>
                  <Settings color="#cbd5e1" size={20} /> Settings
               </h3>
               <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
                  <li style={{ cursor: 'pointer', color: 'var(--text-muted)' }}>Security Check</li>
                  <li style={{ cursor: 'pointer', color: 'var(--text-muted)' }}>Notifications</li>
                  <li style={{ cursor: 'pointer', color: 'var(--text-muted)' }}>Theme: Dark UI</li>
               </ul>
            </div>
            
            <button onClick={handleLogout} className="button-outline" style={{ marginTop: '24px', width: '100%', borderColor: '#f43f5e', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
               <LogOut size={16} /> Secure Logout
            </button>
         </div>

      </div>

    </div>
  );
}
