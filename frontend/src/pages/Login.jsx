import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { auth, googleProvider, githubProvider } from '../lib/firebase';
import { signInWithPopup, onAuthStateChanged } from 'firebase/auth';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        navigate('/dashboard');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleLogin = async (providerType) => {
    setLoading(true);
    try {
      const provider = providerType === 'google' ? googleProvider : githubProvider;
      const result = await signInWithPopup(auth, provider);
      console.log('Successfully logged in', result.user.uid);
      navigate('/onboarding');
    } catch (error) {
      console.error('Login error', error);
      alert('Authentication failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container flex-center" style={{ minHeight: '80vh' }}>
      <div className="glass-panel" style={{ padding: '40px', width: '100%', maxWidth: '450px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Welcome to <span className="gradient-text">Interview-Drill</span></h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Sign in to continue your interview prep journey.</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <button 
            className="button-primary" 
            style={{ width: '100%', padding: '14px', position: 'relative', background: 'white', color: 'black' }}
            onClick={() => handleLogin('google')}
            disabled={loading}
          >
            <Mail style={{ position: 'absolute', left: '16px' }} size={20} />
            {loading ? 'Authenticating...' : 'Continue with Google'}
          </button>
          
          <button 
            className="button-outline" 
            style={{ width: '100%', padding: '14px', position: 'relative' }}
            onClick={() => handleLogin('github')}
            disabled={loading}
          >
            <svg style={{ position: 'absolute', left: '16px' }} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path><path d="M9 18c-4.51 2-5-2-7-2"></path></svg>
            Continue with GitHub
          </button>
        </div>
      </div>
    </div>
  );
}
