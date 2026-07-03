import React from 'react';

const TerminalWindow = ({ children, title = 'RESUME.JSON', className = '' }) => {
  return (
    <div className={`w-full bg-[#121212] border border-[#2c2c2c] rounded-lg shadow-2xl overflow-hidden flex flex-col font-mono ${className}`}>
      {/* Top Header Bar */}
      <div className="bg-[#1a1a1a] border-b border-[#2c2c2c] px-4 py-3 flex items-center justify-between select-none">
        {/* Three dots (red/yellow/green) */}
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e]"></div>
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123]"></div>
          <div className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab29]"></div>
        </div>
        
        {/* Terminal Title Tab */}
        <div className="bg-[#121212] px-4 py-1.5 border-t-2 border-[#f5a623] text-xs font-semibold text-[#f5a623] rounded-t-md -mb-3 mt-0.5 tracking-wider">
          {title}
        </div>
        
        {/* Right side spacer */}
        <div className="w-12"></div>
      </div>
      
      {/* Terminal Content Area */}
      <div className="flex-1 p-6 overflow-auto text-gray-300 relative scanlines">
        {children}
      </div>
    </div>
  );
};

export default TerminalWindow;
