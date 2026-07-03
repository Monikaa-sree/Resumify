import React from 'react';
import TerminalWindow from './TerminalWindow';

const ResumeView = ({ data, theme }) => {
  if (!data) return null;

  const renderSection = (title, content) => {
    if (!content || (Array.isArray(content) && content.length === 0)) return null;
    
    return (
      <div className="mb-6">
        <div className={`text-sm font-bold uppercase tracking-wider mb-3 ${theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-600'}`}>
          {title}
        </div>
        {content}
      </div>
    );
  };

  return (
    <TerminalWindow title="RESUME.JSON" theme={theme} className="max-h-[600px]">
      <div className="text-left text-xs text-gray-300 font-mono leading-relaxed space-y-4 select-all">
        
        {/* Name & Title */}
        <div>
          <div className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-100'}`}>
            {data.name}
          </div>
          {data.title && (
            <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-400'}`}>
              {data.title}
            </div>
          )}
        </div>

        {/* Contact */}
        {renderSection('CONTACT', (
          <div className="space-y-1 text-xs">
            {data.contact?.phone && (
              <div>
                <span className="text-gray-500">Phone</span> {data.contact.phone}
              </div>
            )}
            {data.contact?.email && (
              <div>
                <span className="text-gray-500">Email</span> <span className={theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-500'}>{data.contact.email}</span>
              </div>
            )}
            {data.contact?.linkedin && (
              <div>
                <span className="text-gray-500">LinkedIn</span> <a href={data.contact.linkedin} target="_blank" rel="noreferrer" className={`${theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-500'} hover:underline`}>{data.contact.linkedin}</a>
              </div>
            )}
            {data.contact?.github && (
              <div>
                <span className="text-gray-500">GitHub</span> <a href={`https://github.com/${data.contact.github}`} target="_blank" rel="noreferrer" className={`${theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-500'} hover:underline`}>{data.contact.github}</a>
              </div>
            )}
          </div>
        ))}

        {/* Skills */}
        {renderSection('SKILLS', (
          <div className="flex flex-wrap gap-2">
            {data.skills?.map((skill, idx) => (
              <span 
                key={idx}
                className={`px-2 py-1 border rounded text-xs ${theme === 'dark' ? 'border-[#333] text-gray-300 bg-[#0d0d0d]' : 'border-gray-400 text-gray-300 bg-gray-900'}`}
              >
                {skill}
              </span>
            ))}
          </div>
        ))}

        {/* Experience */}
        {renderSection('EXPERIENCE', (
          <div className="space-y-4">
            {data.experience?.map((exp, idx) => (
              <div key={idx} className="space-y-1">
                <div className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-100'}`}>
                  {exp.role}
                  {exp.company && <span className="text-gray-500"> — {exp.company}</span>}
                </div>
                {exp.dates && (
                  <div className="text-gray-500 text-xs italic">
                    {exp.dates}
                  </div>
                )}
                {exp.bullets?.length > 0 && (
                  <ul className="space-y-1 ml-4 text-gray-400">
                    {exp.bullets.map((bullet, bidx) => (
                      <li key={bidx} className="text-xs">
                        • {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ))}

        {/* Education */}
        {renderSection('EDUCATION', (
          <div className="space-y-3">
            {data.education?.map((edu, idx) => (
              <div key={idx} className="space-y-1">
                <div className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-100'}`}>
                  {edu.degree}
                </div>
                {edu.institution && (
                  <div className="text-gray-500 text-xs">
                    {edu.institution}
                  </div>
                )}
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{edu.dates}</span>
                  {edu.percentage && <span>{edu.percentage}</span>}
                </div>
              </div>
            ))}
          </div>
        ))}

        {/* Certifications */}
        {renderSection('CERTIFICATIONS', (
          <ul className="space-y-1">
            {data.certifications?.map((cert, idx) => (
              <li key={idx} className="text-xs text-gray-400">
                • {cert}
              </li>
            ))}
          </ul>
        ))}

        {/* Achievements */}
        {renderSection('ACHIEVEMENTS', (
          <ul className="space-y-1">
            {data.achievements?.map((ach, idx) => (
              <li key={idx} className="text-xs text-gray-400">
                • {ach}
              </li>
            ))}
          </ul>
        ))}

      </div>
    </TerminalWindow>
  );
};

export default ResumeView;
