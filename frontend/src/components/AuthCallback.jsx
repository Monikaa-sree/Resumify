import React, { useEffect } from 'react';

const AuthCallback = ({ onLoginSuccess }) => {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const username = params.get('username');

    if (token && username) {
      localStorage.setItem('token', token);
      localStorage.setItem('username', username);
      onLoginSuccess(token, username);
    } else {
      // Direct redirect back to index if query parsing failed
      window.location.href = '/?error=auth_callback_failed';
    }
  }, [onLoginSuccess]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white font-mono">
      <div className="text-center space-y-4">
        <div className="w-10 h-10 border-t-2 border-r-2 border-[#f5a623] border-solid rounded-full animate-spin mx-auto"></div>
        <p className="text-sm text-gray-400 tracking-wider">AUTHENTICATING SECURE SESSION...</p>
        <p className="text-[#f5a623] text-xs font-semibold">GETTING USER INFORMATION...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
