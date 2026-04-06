import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Brain, LogIn } from 'lucide-react';
import { auth } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Interview from './pages/Interview';
import Feedback from './pages/Feedback';
import Profile from './pages/Profile';

function Navbar({ user }) {
  const location = useLocation();
  const hideLoginBtn = ['/login', '/onboarding', '/dashboard', '/interview', '/feedback'].includes(location.pathname);

  return (
    <nav style={{ padding: '20px 0', borderBottom: '1px solid var(--glass-border)', background: 'rgba(5, 10, 15, 0.8)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="container flex-between">
        <Link to="/" className="flex-center" style={{ gap: '10px' }}>
          <Brain color="var(--primary-accent)" size={28} />
          <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.5px' }}>Interview-Drill</span>
        </Link>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          {!hideLoginBtn && !user && (
            <>
              <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Features</Link>
              <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Pricing</Link>
              <Link to="/login" className="button-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                 Sign up <LogIn size={16}/>
              </Link>
            </>
          )}
          {user && (
             <Link to="/dashboard" className="button-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
               Dashboard
             </Link>
          )}
          {user && (
             <Link to="/profile" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(45deg, var(--bg-gradient-start), var(--primary-accent))', color: 'white', fontWeight: 600, textDecoration: 'none' }}>
               {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
             </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div className="glow-orb" style={{ top: '-10%', left: '10%' }}></div>
        <div className="glow-orb" style={{ bottom: '-10%', right: '10%', background: '#8b5cf6', width: '500px', height: '500px' }}></div>
        
        <Navbar user={user} />
        
        <main style={{ flex: 1, padding: '40px 0' }}>
          <Routes>
            <Route path="/" element={<LandingPage user={user} />} />
            <Route path="/login" element={<Login />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/interview" element={<Interview />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/profile" element={<Profile user={user} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
