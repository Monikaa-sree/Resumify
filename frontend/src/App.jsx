import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import AuthCallback from './components/AuthCallback';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [error, setError] = useState(null);

  // Sync route on popstate (browser back/forward)
  useEffect(() => {
    try {
      const handleLocationChange = () => {
        setCurrentPath(window.location.pathname);
      };
      window.addEventListener('popstate', handleLocationChange);
      return () => window.removeEventListener('popstate', handleLocationChange);
    } catch (err) {
      console.error('Route error:', err);
      setError(err.message);
    }
  }, []);

  // Update localStorage theme
  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLoginSuccess = (newToken, newUsername) => {
    setToken(newToken);
    setUsername(newUsername);
    // Clear the address bar parameters and transition to root path
    window.history.replaceState({}, document.title, '/');
    setCurrentPath('/');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken('');
    setUsername('');
    window.history.replaceState({}, document.title, '/');
    setCurrentPath('/');
  };

  const handleLoginClick = () => {
    // Redirect to the backend OAuth initialization
    window.location.href = '/api/auth/github';
  };

  // Basic routing handler
  if (error) {
    return (
      <div style={{
        padding: '20px',
        backgroundColor: '#1a1a1a',
        color: '#ff6b6b',
        fontFamily: 'monospace',
        height: '100vh',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        fontSize: '14px'
      }}>
        <h2>❌ Application Error</h2>
        <p>{error}</p>
        <button
          onClick={() => setError(null)}
          style={{
            padding: '10px 20px',
            backgroundColor: '#2a2a2a',
            color: '#fff',
            border: '1px solid #ff6b6b',
            cursor: 'pointer',
            marginTop: '20px'
          }}
        >
          Retry
        </button>
        <p style={{ marginTop: '20px', fontSize: '12px', color: '#888' }}>
          Check the browser console (F12) for more details
        </p>
      </div>
    );
  }

  if (currentPath === '/auth-callback') {
    return <AuthCallback onLoginSuccess={handleLoginSuccess} />;
  }

  if (token && username) {
    return (
      <Dashboard
        token={token}
        username={username}
        theme={theme}
        toggleTheme={toggleTheme}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <LandingPage
      onLoginClick={handleLoginClick}
      theme={theme}
      toggleTheme={toggleTheme}
    />
  );
}

export default App;
