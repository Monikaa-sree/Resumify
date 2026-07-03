import React, { useState, useEffect } from 'react';
import { Terminal, Upload, FileText, ArrowRight, Eye, CheckCircle2, AlertCircle, LogOut, Sun, Moon } from 'lucide-react';
import TerminalWindow from './TerminalWindow';
import ResumeEditor from './ResumeEditor';
import ResumeView from './ResumeView';

const Dashboard = ({ token, username, theme, toggleTheme, onLogout }) => {
  const [viewState, setViewState] = useState('CHECKING'); // CHECKING, UPLOAD_IDLE, PARSING, PREVIEW, EDITING, PUBLISHED
  const [parsedData, setParsedData] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPublished, setIsPublished] = useState(false);

  // Check if user already has an existing resume on load
  useEffect(() => {
    const fetchExistingResume = async () => {
      try {
        const response = await fetch(`/api/resume/${username}`);
        if (response.ok) {
          const data = await response.json();
          setParsedData(data);
          setIsPublished(true);
          setViewState('PUBLISHED');
        } else {
          // If not found or not published, user starts at upload
          setViewState('UPLOAD_IDLE');
        }
      } catch (err) {
        console.error('Error fetching existing resume:', err);
        setViewState('UPLOAD_IDLE');
      }
    };
    fetchExistingResume();
  }, [username]);

  // Drag handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processFile(file);
    }
  };

  const processFile = async (file) => {
    if (file.type !== "application/pdf") {
      setErrorMsg("Error: Only PDF resumes are supported.");
      return;
    }
    setErrorMsg('');
    setViewState('PARSING');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await fetch('/api/resume/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to parse resume');
      }

      setParsedData(data);
      setViewState('PREVIEW');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'AI parsing pipeline failed. Please try again.');
      setViewState('UPLOAD_IDLE');
    }
  };

  // Save resume handler
  const handleSaveResume = async (resumeToSave) => {
    try {
      const response = await fetch(`/api/resume/${username}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(resumeToSave)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save resume');
      }

      setParsedData(data.resume);
      setViewState('PUBLISHED');
      // Automatically publish after save & continue
      handlePublish();
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to save resume changes: ' + err.message);
    }
  };

  // Publish resume handler
  const handlePublish = async () => {
    try {
      const response = await fetch(`/api/resume/${username}/publish`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to publish');
      }

      setIsPublished(true);
      setViewState('PUBLISHED');
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to publish resume: ' + err.message);
    }
  };

  const skipAndPublish = async () => {
    if (!parsedData) return;
    await handleSaveResume(parsedData);
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between transition-colors duration-200 ${
      theme === 'dark' ? 'bg-[#0a0a0a] text-gray-200' : 'bg-gray-100 text-gray-800'
    }`}>
      {/* Header */}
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
          <span className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
            USER: <span className={theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-600'}>@{username}</span>
          </span>

          <button 
            onClick={toggleTheme} 
            className={`p-2 rounded border focus:outline-none focus:ring-1 ${
              theme === 'dark' 
                ? 'border-[#333] hover:bg-[#1a1a1a] text-[#f5a623] focus:ring-[#f5a623]' 
                : 'border-gray-300 hover:bg-gray-200 text-orange-600 focus:ring-orange-500'
            }`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={onLogout}
            className={`px-3 py-1.5 border rounded text-xs font-semibold flex items-center space-x-1.5 transition-all ${
              theme === 'dark' 
                ? 'border-[#333] text-gray-400 hover:border-red-500 hover:text-red-500' 
                : 'border-gray-300 text-gray-600 hover:border-red-600 hover:text-red-600'
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>[ logout ]</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 flex flex-col justify-center">
        
        {/* CHECKING STATE */}
        {viewState === 'CHECKING' && (
          <div className="text-center space-y-4 font-mono py-12">
            <div className="w-10 h-10 border-t-2 border-r-2 border-[#f5a623] rounded-full animate-spin mx-auto"></div>
            <p className="text-sm text-gray-400">CONNECTING SECURE DATABASE...</p>
          </div>
        )}

        {/* UPLOAD IDLE STATE */}
        {viewState === 'UPLOAD_IDLE' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className={`text-2xl font-bold tracking-tight mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Upload Resume PDF
              </h2>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Drag and drop your resume. Our AI parser will read the document, parse its text, and structure it.
              </p>
            </div>

            {errorMsg && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-4 rounded-lg flex items-center space-x-3 text-sm font-mono">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Drag & drop upload target */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-12 text-center transition-all relative ${
                dragActive 
                  ? 'border-[#f5a623] bg-[#f5a623]/5' 
                  : theme === 'dark' 
                    ? 'border-[#333] hover:border-[#f5a623]/40 bg-[#0d0d0d]' 
                    : 'border-gray-300 hover:border-orange-500 bg-white'
              }`}
            >
              <input
                type="file"
                id="file-upload"
                accept=".pdf"
                className="hidden"
                onChange={handleFileInput}
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center space-y-4">
                <div className={`p-4 rounded-full border ${
                  theme === 'dark' ? 'border-[#222] bg-[#1a1a1a]' : 'border-gray-200 bg-gray-55'
                }`}>
                  <Upload className={`w-8 h-8 ${theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-600'}`} />
                </div>
                <div className="space-y-1">
                  <p className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    drag & drop your resume PDF here
                  </p>
                  <p className="text-xs text-gray-500">
                    or click to browse local files (PDF only, max 10MB)
                  </p>
                </div>
              </label>
            </div>

            <div className="text-center text-xs text-gray-500">
              🔒 No fake data will be generated. Content matches your PDF strictly.
            </div>
          </div>
        )}

        {/* PARSING STATE */}
        {viewState === 'PARSING' && (
          <div className="max-w-md mx-auto w-full">
            <TerminalWindow title="PARSING..." theme={theme}>
              <div className="space-y-3 text-xs text-left font-mono">
                <p className="text-[#f5a623]">[INFO] INITIALIZING RESUME PARSING PIPELINE...</p>
                <p className="text-[#f5a623]">[INFO] READING PDF BINARY STREAM...</p>
                <p className="text-[#f5a623] font-semibold animate-pulse">[INFO] EX-TRACTING RAW TEXT...</p>
                <p className="text-gray-400">[INFO] SENDING TO CLAUDE AI FOR STRUCTURE MAPPING...</p>
                <p className="text-gray-500">Processing structured schema fields...</p>
                <div className="w-full bg-[#222] h-2 rounded-full overflow-hidden mt-4">
                  <div className="bg-[#f5a623] h-full animate-[pulse_1.5s_infinite] w-3/4 rounded-full"></div>
                </div>
              </div>
            </TerminalWindow>
          </div>
        )}

        {/* PREVIEW PARSED JSON STATE */}
        {viewState === 'PREVIEW' && parsedData && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className={`text-2xl font-bold tracking-tight mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Resume Preview
              </h2>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Your parsed resume below. Edit or publish directly from here.
              </p>
            </div>

            <ResumeView data={parsedData} theme={theme} />

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => setViewState('UPLOAD_IDLE')}
                className={`px-4 py-2 border rounded font-bold text-xs transition-all ${
                  theme === 'dark'
                    ? 'border-[#333] text-gray-400 hover:bg-[#1a1a1a]'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-200'
                }`}
              >
                [ upload again ]
              </button>

              <div className="flex space-x-4">
                <button
                  onClick={skipAndPublish}
                  className={`px-4 py-2 border rounded font-bold text-xs transition-all ${
                    theme === 'dark'
                      ? 'border-[#333] text-gray-300 hover:border-gray-200'
                      : 'border-gray-300 text-gray-700 hover:border-gray-600'
                  }`}
                >
                  [ skip & publish ]
                </button>
                
                <button
                  onClick={() => setViewState('EDITING')}
                  className={`px-4 py-2 border rounded font-bold text-xs flex items-center space-x-1.5 transition-all ${
                    theme === 'dark'
                      ? 'border-[#f5a623] text-[#f5a623] hover:bg-[#f5a623] hover:text-black'
                      : 'border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white'
                  }`}
                >
                  <span>[ edit details ]</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDITING STATE */}
        {viewState === 'EDITING' && parsedData && (
          <div className="space-y-6">
            <div>
              <h2 className={`text-2xl font-bold tracking-tight mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Edit Resume Details
              </h2>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Edit parsed records, structure missing bullets, or manually supplement details.
              </p>
            </div>

            <ResumeEditor
              initialData={parsedData}
              theme={theme}
              onSave={handleSaveResume}
              onCancel={() => setViewState('PREVIEW')}
            />
          </div>
        )}

        {/* PUBLISHED STATE */}
        {viewState === 'PUBLISHED' && parsedData && (
          <div className="space-y-8 text-left">
            <div className="flex items-center space-x-3 p-4 border rounded-xl bg-green-500/5 border-green-500/20">
              <CheckCircle2 className="w-8 h-8 text-green-500 flex-shrink-0" />
              <div>
                <h3 className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Resume published successfully!
                </h3>
                <p className="text-xs text-gray-500">
                  Your terminal resume is hosted and active.
                </p>
              </div>
            </div>

            {/* Resume Preview */}
            <ResumeView data={parsedData} theme={theme} />
            <div className="space-y-3">
              <h4 className={`text-sm font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                🖥️ View via Command Line
              </h4>
              <p className="text-xs text-gray-500">
                Run the following npx command on any machine to view your resume in chalk styled terminal layout:
              </p>
              
              <div className={`p-4 border rounded-lg flex items-center justify-between font-mono text-sm ${
                theme === 'dark' ? 'bg-[#0d0d0d] border-[#222]' : 'bg-white border-gray-200'
              }`}>
                <span className={theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-600'}>
                  npx resumify {username}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`npx resumify ${username}`);
                    alert('Copied CLI command to clipboard!');
                  }}
                  className={`px-3 py-1 border rounded text-xs font-semibold hover:bg-gray-100 dark:hover:bg-[#1a1a1a] ${
                    theme === 'dark' ? 'border-[#333] text-gray-400' : 'border-gray-300 text-gray-600'
                  }`}
                >
                  [ copy ]
                </button>
              </div>
            </div>

            {/* Public JSON link */}
            <div className="space-y-3">
              <h4 className={`text-sm font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                🌐 Public API Endpoint
              </h4>
              <p className="text-xs text-gray-500">
                Access your raw structured JSON format directly:
              </p>
              <div className={`p-4 border rounded-lg flex items-center justify-between font-mono text-xs ${
                theme === 'dark' ? 'bg-[#0d0d0d] border-[#222]' : 'bg-white border-gray-200'
              }`}>
                <a
                  href={`${window.location.origin}/api/resume/${username}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline text-gray-400 hover:text-white break-all"
                >
                  {window.location.origin}/api/resume/{username}
                </a>
                <a
                  href={`${window.location.origin}/api/resume/${username}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`px-3 py-1 border rounded font-semibold text-xs flex items-center gap-1 shrink-0 ${
                    theme === 'dark' ? 'border-[#333] text-gray-400 hover:text-white' : 'border-gray-300 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> View JSON
                </a>
              </div>
            </div>

            <div className="flex space-x-4 pt-4 border-t border-[#1a1a1a]">
              <button
                onClick={() => setViewState('EDITING')}
                className={`px-5 py-2.5 border rounded-lg font-bold text-sm transition-all ${
                  theme === 'dark'
                    ? 'border-[#333] text-gray-300 hover:border-gray-200'
                    : 'border-gray-300 text-gray-600 hover:border-gray-500'
                }`}
              >
                [ edit resume ]
              </button>

              <button
                onClick={() => setViewState('UPLOAD_IDLE')}
                className={`px-5 py-2.5 border rounded-lg font-bold text-sm transition-all ${
                  theme === 'dark'
                    ? 'border-[#f5a623] text-[#f5a623] hover:bg-[#f5a623] hover:text-black'
                    : 'border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white'
                }`}
              >
                [ upload new pdf ]
              </button>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className={`border-t py-6 text-center text-xs ${
        theme === 'dark' ? 'border-[#1a1a1a] text-gray-600 bg-[#080808]' : 'border-gray-200 text-gray-400 bg-white'
      }`}>
        <p>Resumify.io &copy; {new Date().getFullYear()} ━ Hosted with MongoDB. Powered by Claude.</p>
      </footer>
    </div>
  );
};

export default Dashboard;
