import React, { useState } from 'react';
import { Terminal, Github, Sun, Moon } from 'lucide-react';
import TerminalWindow from './TerminalWindow';

const LandingPage = ({ onLoginClick, theme, toggleTheme }) => {
  const [typedCommand, setTypedCommand] = useState('npx resumify guest');
  const [simulatedOutput, setSimulatedOutput] = useState([
    'Fetching resume for guest...',
    'User: guest (Not Registered)',
    'Status: Try signing in to create your own!'
  ]);

  const handleCommandChange = (e) => {
    setTypedCommand(e.target.value);
  };

  const handleCommandSubmit = (e) => {
    e.preventDefault();
    const command = typedCommand.trim();
    if (command.startsWith('npx resumify ')) {
      const user = command.substring(13).trim();
      if (!user) {
        setSimulatedOutput(['Error: Please provide a username.']);
      } else {
        setSimulatedOutput([
          `Fetching resume for ${user}...`,
          `User: ${user}`,
          `Status: SUCCESS`,
          `─────────────────────────────────────────`,
          `█ SKILLS: React, Node.js, AI Integration`,
          `█ EXPERIENCE: Senior Engineer @ AI Corp`,
          `─────────────────────────────────────────`,
          `Run 'npx resumify <your_username>' after publishing!`
        ]);
      }
    } else {
      setSimulatedOutput([
        `Command not recognized: '${command}'`,
        `Try: npx resumify <username>`
      ]);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between transition-colors duration-200 ${
      theme === 'dark' ? 'bg-[#0a0a0a] text-gray-200' : 'bg-gray-100 text-gray-800'
    }`}>
      {/* Header bar */}
      <header className={`border-b px-6 py-4 flex items-center justify-between ${
        theme === 'dark' ? 'border-[#222] bg-[#0c0c0c]' : 'border-gray-300 bg-white'
      }`}>
        <div className="flex items-center space-x-2">
          <Terminal className={`w-6 h-6 ${theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-600'}`} />
          <span className={`font-bold tracking-wider text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            RESUMIFY.IO
          </span>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Light/Dark Toggle */}
          <button 
            onClick={toggleTheme} 
            className={`p-2 rounded border focus:outline-none focus:ring-1 ${
              theme === 'dark' 
                ? 'border-[#333] hover:bg-[#1a1a1a] text-[#f5a623] focus:ring-[#f5a623]' 
                : 'border-gray-300 hover:bg-gray-200 text-orange-600 focus:ring-orange-500'
            }`}
            title="Toggle Light/Dark Theme"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            onClick={onLoginClick}
            className={`px-4 py-2 border rounded font-semibold text-sm flex items-center space-x-2 transition-all ${
              theme === 'dark' 
                ? 'border-[#f5a623] text-[#f5a623] hover:bg-[#f5a623] hover:text-black' 
                : 'border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white'
            }`}
          >
            <Github className="w-4 h-4" />
            <span>[ sign in ]</span>
          </button>
        </div>
      </header>

      {/* Hero section */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 flex flex-col lg:flex-row items-center justify-between gap-12">
        <div className="flex-1 space-y-6 text-left">
          <div className={`inline-block px-3 py-1 text-xs border rounded-full font-semibold uppercase tracking-widest ${
            theme === 'dark' ? 'border-[#333] text-[#f5a623]' : 'border-gray-300 text-orange-600'
          }`}>
            🤖 AI-Powered Resume Hosting
          </div>
          <h1 className={`text-4xl lg:text-5xl font-extrabold tracking-tight ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Host Your Resume In The{' '}
            <span className={theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-600'}>
              Terminal
            </span>
          </h1>
          <p className={`text-base max-w-md ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            Upload a standard resume PDF. Our AI parses and structures it. Edit online and publish instantly to be viewed via a custom CLI tool.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={onLoginClick}
              className={`px-6 py-3 border rounded-lg font-bold text-base flex items-center justify-center space-x-3 shadow-lg transition-all ${
                theme === 'dark' 
                  ? 'border-[#f5a623] text-[#f5a623] hover:bg-[#f5a623] hover:text-black hover:shadow-[#f5a623]/20' 
                  : 'border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white hover:shadow-orange-600/20'
              }`}
            >
              <Github className="w-5 h-5" />
              <span>[ sign in with github ]</span>
            </button>
          </div>

          <div className="pt-4 text-xs text-gray-500">
            * Fully structured JSON schema. Zero fake data policy.
          </div>
        </div>

        {/* Hero Interactive Terminal Window */}
        <div className="flex-1 w-full max-w-md lg:max-w-none">
          <TerminalWindow title="RESUMIFY-CLI" theme={theme}>
            <div className="space-y-4 text-sm">
              <p className="text-gray-500">// Run resumify CLI commands below</p>
              
              <form onSubmit={handleCommandSubmit} className="flex items-center space-x-2">
                <span className={theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-600'}>$</span>
                <input
                  type="text"
                  value={typedCommand}
                  onChange={handleCommandChange}
                  className="flex-1 bg-transparent border-none outline-none text-white font-mono placeholder-gray-700"
                  placeholder="npx resumify <username>"
                />
              </form>

              <div className="space-y-1 font-mono text-xs">
                {simulatedOutput.map((line, idx) => (
                  <p key={idx} className={
                    line.startsWith('Error:') ? 'text-red-500' : 
                    line.startsWith('█') ? 'text-[#f5a623]' : 'text-gray-400'
                  }>
                    {line}
                  </p>
                ))}
                <div className="text-gray-400">
                  $ <span className="terminal-cursor"></span>
                </div>
              </div>
            </div>
          </TerminalWindow>
        </div>
      </main>

      {/* Footer */}
      <footer className={`border-t py-6 text-center text-xs ${
        theme === 'dark' ? 'border-[#1a1a1a] text-gray-600 bg-[#080808]' : 'border-gray-200 text-gray-400 bg-white'
      }`}>
        <p>Resumify.io &copy; {new Date().getFullYear()} ━ A Terminal themed host. Designed with JetBrains Mono.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
