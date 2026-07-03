import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';

const ResumeEditor = ({ initialData, onSave, onCancel, theme }) => {
  const [resume, setResume] = useState(initialData);
  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState('');
  const [newAch, setNewAch] = useState('');

  const handleChange = (field, value) => {
    setResume(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleContactChange = (field, value) => {
    setResume(prev => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value
      }
    }));
  };

  // Skills
  const addSkill = () => {
    if (newSkill.trim() && !resume.skills.includes(newSkill.trim())) {
      handleChange('skills', [...resume.skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove) => {
    handleChange('skills', resume.skills.filter(s => s !== skillToRemove));
  };

  // Experience
  const handleExperienceChange = (index, field, value) => {
    const updated = [...resume.experience];
    updated[index] = { ...updated[index], [field]: value };
    handleChange('experience', updated);
  };

  const addExperience = () => {
    const newItem = { role: '', company: '', dates: '', bullets: [] };
    handleChange('experience', [...resume.experience, newItem]);
  };

  const removeExperience = (index) => {
    handleChange('experience', resume.experience.filter((_, idx) => idx !== index));
  };

  const handleBulletChange = (expIndex, bulletIndex, value) => {
    const updatedExp = [...resume.experience];
    const updatedBullets = [...updatedExp[expIndex].bullets];
    updatedBullets[bulletIndex] = value;
    updatedExp[expIndex] = { ...updatedExp[expIndex], bullets: updatedBullets };
    handleChange('experience', updatedExp);
  };

  const addBullet = (expIndex) => {
    const updatedExp = [...resume.experience];
    const updatedBullets = [...updatedExp[expIndex].bullets, ''];
    updatedExp[expIndex] = { ...updatedExp[expIndex], bullets: updatedBullets };
    handleChange('experience', updatedExp);
  };

  const removeBullet = (expIndex, bulletIndex) => {
    const updatedExp = [...resume.experience];
    const updatedBullets = updatedExp[expIndex].bullets.filter((_, idx) => idx !== bulletIndex);
    updatedExp[expIndex] = { ...updatedExp[expIndex], bullets: updatedBullets };
    handleChange('experience', updatedExp);
  };

  // Education
  const handleEducationChange = (index, field, value) => {
    const updated = [...resume.education];
    updated[index] = { ...updated[index], [field]: value };
    handleChange('education', updated);
  };

  const addEducation = () => {
    const newItem = { degree: '', institution: '', dates: '', percentage: '' };
    handleChange('education', [...resume.education, newItem]);
  };

  const removeEducation = (index) => {
    handleChange('education', resume.education.filter((_, idx) => idx !== index));
  };

  // Certifications
  const addCertification = () => {
    if (newCert.trim() && !resume.certifications.includes(newCert.trim())) {
      handleChange('certifications', [...resume.certifications, newCert.trim()]);
      setNewCert('');
    }
  };

  const removeCertification = (index) => {
    handleChange('certifications', resume.certifications.filter((_, idx) => idx !== index));
  };

  // Achievements
  const addAchievement = () => {
    if (newAch.trim() && !resume.achievements.includes(newAch.trim())) {
      handleChange('achievements', [...resume.achievements, newAch.trim()]);
      setNewAch('');
    }
  };

  const removeAchievement = (index) => {
    handleChange('achievements', resume.achievements.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(resume);
  };

  const inputClass = `w-full px-3 py-2 border rounded font-mono text-sm focus:outline-none focus:ring-1 ${
    theme === 'dark'
      ? 'bg-[#121212] border-[#333] text-gray-200 focus:border-[#f5a623] focus:ring-[#f5a623]'
      : 'bg-white border-gray-300 text-gray-800 focus:border-orange-500 focus:ring-orange-500'
  }`;

  const labelClass = `block text-xs font-semibold uppercase tracking-wider mb-1 ${
    theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
  }`;

  const headingClass = `text-lg font-bold border-b pb-1 mb-4 flex items-center justify-between ${
    theme === 'dark' ? 'border-[#222] text-[#f5a623]' : 'border-gray-200 text-orange-600'
  }`;

  const sectionContainerClass = `p-4 border rounded-lg mb-6 ${
    theme === 'dark' ? 'border-[#1a1a1a] bg-[#0d0d0d]' : 'border-gray-200 bg-[#fbfbfb]'
  }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. Header Information */}
      <div className={sectionContainerClass}>
        <h3 className={headingClass}>Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Name</label>
            <input
              type="text"
              value={resume.name || ''}
              onChange={e => handleChange('name', e.target.value)}
              className={inputClass}
              placeholder="e.g. Monik Patel"
            />
          </div>
          <div>
            <label className={labelClass}>Title / Headline</label>
            <input
              type="text"
              value={resume.title || ''}
              onChange={e => handleChange('title', e.target.value)}
              className={inputClass}
              placeholder="e.g. Software Engineer"
            />
          </div>
        </div>
      </div>

      {/* 2. Contact Information */}
      <div className={sectionContainerClass}>
        <h3 className={headingClass}>Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Phone</label>
            <input
              type="text"
              value={resume.contact?.phone || ''}
              onChange={e => handleContactChange('phone', e.target.value)}
              className={inputClass}
              placeholder="e.g. +1 234 567 890"
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              value={resume.contact?.email || ''}
              onChange={e => handleContactChange('email', e.target.value)}
              className={inputClass}
              placeholder="e.g. name@domain.com"
            />
          </div>
          <div>
            <label className={labelClass}>LinkedIn Username</label>
            <input
              type="text"
              value={resume.contact?.linkedin || ''}
              onChange={e => handleContactChange('linkedin', e.target.value)}
              className={inputClass}
              placeholder="e.g. monik-patel"
            />
          </div>
          <div>
            <label className={labelClass}>GitHub Username</label>
            <input
              type="text"
              value={resume.contact?.github || ''}
              onChange={e => handleContactChange('github', e.target.value)}
              className={inputClass}
              placeholder="e.g. monikpatel"
            />
          </div>
        </div>
      </div>

      {/* 3. Skills */}
      <div className={sectionContainerClass}>
        <h3 className={headingClass}>Skills</h3>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newSkill}
            onChange={e => setNewSkill(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            className={inputClass}
            placeholder="Add a skill and press Enter"
          />
          <button
            type="button"
            onClick={addSkill}
            className={`px-4 py-2 border rounded font-mono text-sm flex items-center gap-1 ${
              theme === 'dark'
                ? 'border-[#333] hover:border-[#f5a623] text-gray-300 hover:text-[#f5a623]'
                : 'border-gray-300 hover:border-orange-500 text-gray-700 hover:text-orange-500'
            }`}
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          {resume.skills && resume.skills.length > 0 ? (
            resume.skills.map((skill, idx) => (
              <span
                key={idx}
                className={`px-3 py-1.5 border rounded-full text-xs font-semibold flex items-center gap-2 ${
                  theme === 'dark'
                    ? 'border-[#f5a623]/40 bg-[#f5a623]/5 text-[#f5a623]'
                    : 'border-orange-600/40 bg-orange-600/5 text-orange-600'
                }`}
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="hover:text-red-500"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))
          ) : (
            <span className="text-xs text-gray-500 italic">No skills added yet.</span>
          )}
        </div>
      </div>

      {/* 4. Experience */}
      <div className={sectionContainerClass}>
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-lg font-bold ${theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-600'}`}>
            Experience
          </h3>
          <button
            type="button"
            onClick={addExperience}
            className={`px-3 py-1 border rounded text-xs font-semibold flex items-center gap-1 transition-all ${
              theme === 'dark'
                ? 'border-[#f5a623] text-[#f5a623] hover:bg-[#f5a623] hover:text-black'
                : 'border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" /> [ + add item ]
          </button>
        </div>
        <div className="space-y-6">
          {resume.experience && resume.experience.length > 0 ? (
            resume.experience.map((exp, expIdx) => (
              <div
                key={expIdx}
                className={`p-4 border rounded-md relative ${
                  theme === 'dark' ? 'border-[#222] bg-[#121212]' : 'border-gray-200 bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => removeExperience(expIdx)}
                  className="absolute top-4 right-4 text-red-500 hover:text-red-700"
                  title="Remove Job"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                  <div>
                    <label className={labelClass}>Role / Job Title</label>
                    <input
                      type="text"
                      value={exp.role || ''}
                      onChange={e => handleExperienceChange(expIdx, 'role', e.target.value)}
                      className={inputClass}
                      placeholder="e.g. Senior Developer"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Company</label>
                    <input
                      type="text"
                      value={exp.company || ''}
                      onChange={e => handleExperienceChange(expIdx, 'company', e.target.value)}
                      className={inputClass}
                      placeholder="e.g. Acme Corp"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Dates</label>
                    <input
                      type="text"
                      value={exp.dates || ''}
                      onChange={e => handleExperienceChange(expIdx, 'dates', e.target.value)}
                      className={inputClass}
                      placeholder="e.g. 2022 - Present"
                    />
                  </div>
                </div>

                {/* Bullets */}
                <div className="mt-3">
                  <div className="flex justify-between items-center mb-2">
                    <label className={labelClass}>Responsibilities / Key Achievements</label>
                    <button
                      type="button"
                      onClick={() => addBullet(expIdx)}
                      className={`text-xs font-semibold flex items-center gap-1 ${
                        theme === 'dark' ? 'text-[#f5a623] hover:underline' : 'text-orange-600 hover:underline'
                      }`}
                    >
                      <Plus className="w-3 h-3" /> [ + bullet ]
                    </button>
                  </div>
                  <div className="space-y-2">
                    {exp.bullets && exp.bullets.length > 0 ? (
                      exp.bullets.map((bullet, bulletIdx) => (
                        <div key={bulletIdx} className="flex gap-2 items-center">
                          <span className="text-gray-500 font-bold">•</span>
                          <input
                            type="text"
                            value={bullet || ''}
                            onChange={e => handleBulletChange(expIdx, bulletIdx, e.target.value)}
                            className={inputClass}
                            placeholder="Describe achievement or duty"
                          />
                          <button
                            type="button"
                            onClick={() => removeBullet(expIdx, bulletIdx)}
                            className="text-gray-500 hover:text-red-500 p-1"
                            title="Delete bullet"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-gray-500 italic block">No bullets added yet.</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <span className="text-xs text-gray-500 italic">No experience added yet.</span>
          )}
        </div>
      </div>

      {/* 5. Education */}
      <div className={sectionContainerClass}>
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-lg font-bold ${theme === 'dark' ? 'text-[#f5a623]' : 'text-orange-600'}`}>
            Education
          </h3>
          <button
            type="button"
            onClick={addEducation}
            className={`px-3 py-1 border rounded text-xs font-semibold flex items-center gap-1 transition-all ${
              theme === 'dark'
                ? 'border-[#f5a623] text-[#f5a623] hover:bg-[#f5a623] hover:text-black'
                : 'border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" /> [ + add item ]
          </button>
        </div>
        <div className="space-y-4">
          {resume.education && resume.education.length > 0 ? (
            resume.education.map((edu, eduIdx) => (
              <div
                key={eduIdx}
                className={`p-4 border rounded-md relative ${
                  theme === 'dark' ? 'border-[#222] bg-[#121212]' : 'border-gray-200 bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => removeEducation(eduIdx)}
                  className="absolute top-4 right-4 text-red-500 hover:text-red-700"
                  title="Remove Education"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className={labelClass}>Degree / Course</label>
                    <input
                      type="text"
                      value={edu.degree || ''}
                      onChange={e => handleEducationChange(eduIdx, 'degree', e.target.value)}
                      className={inputClass}
                      placeholder="e.g. B.S. in Computer Science"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Institution</label>
                    <input
                      type="text"
                      value={edu.institution || ''}
                      onChange={e => handleEducationChange(eduIdx, 'institution', e.target.value)}
                      className={inputClass}
                      placeholder="e.g. Stanford University"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Dates</label>
                    <input
                      type="text"
                      value={edu.dates || ''}
                      onChange={e => handleEducationChange(eduIdx, 'dates', e.target.value)}
                      className={inputClass}
                      placeholder="e.g. 2018 - 2022"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Percentage / GPA</label>
                    <input
                      type="text"
                      value={edu.percentage || ''}
                      onChange={e => handleEducationChange(eduIdx, 'percentage', e.target.value)}
                      className={inputClass}
                      placeholder="e.g. 3.8 / 4.0 or 85%"
                    />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <span className="text-xs text-gray-500 italic">No education records added yet.</span>
          )}
        </div>
      </div>

      {/* 6. Certifications */}
      <div className={sectionContainerClass}>
        <h3 className={headingClass}>Certifications</h3>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newCert}
            onChange={e => setNewCert(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCertification())}
            className={inputClass}
            placeholder="Add a certification and press Enter"
          />
          <button
            type="button"
            onClick={addCertification}
            className={`px-4 py-2 border rounded font-mono text-sm flex items-center gap-1 ${
              theme === 'dark'
                ? 'border-[#333] hover:border-[#f5a623] text-gray-300 hover:text-[#f5a623]'
                : 'border-gray-300 hover:border-orange-500 text-gray-700 hover:text-orange-500'
            }`}
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
        <div className="space-y-2 pt-2">
          {resume.certifications && resume.certifications.length > 0 ? (
            resume.certifications.map((cert, idx) => (
              <div
                key={idx}
                className={`flex justify-between items-center px-3 py-2 border rounded text-sm ${
                  theme === 'dark' ? 'border-[#222] bg-[#121212]' : 'border-gray-200 bg-white'
                }`}
              >
                <span>{cert}</span>
                <button
                  type="button"
                  onClick={() => removeCertification(idx)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          ) : (
            <span className="text-xs text-gray-500 italic">No certifications added yet.</span>
          )}
        </div>
      </div>

      {/* 7. Achievements */}
      <div className={sectionContainerClass}>
        <h3 className={headingClass}>Achievements</h3>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newAch}
            onChange={e => setNewAch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addAchievement())}
            className={inputClass}
            placeholder="Add an achievement and press Enter"
          />
          <button
            type="button"
            onClick={addAchievement}
            className={`px-4 py-2 border rounded font-mono text-sm flex items-center gap-1 ${
              theme === 'dark'
                ? 'border-[#333] hover:border-[#f5a623] text-gray-300 hover:text-[#f5a623]'
                : 'border-gray-300 hover:border-orange-500 text-gray-700 hover:text-orange-500'
            }`}
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
        <div className="space-y-2 pt-2">
          {resume.achievements && resume.achievements.length > 0 ? (
            resume.achievements.map((ach, idx) => (
              <div
                key={idx}
                className={`flex justify-between items-center px-3 py-2 border rounded text-sm ${
                  theme === 'dark' ? 'border-[#222] bg-[#121212]' : 'border-gray-200 bg-white'
                }`}
              >
                <span>{ach}</span>
                <button
                  type="button"
                  onClick={() => removeAchievement(idx)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          ) : (
            <span className="text-xs text-gray-500 italic">No achievements added yet.</span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-end space-x-4 pt-4 border-t border-[#222]">
        <button
          type="button"
          onClick={onCancel}
          className={`px-5 py-2.5 border rounded-lg font-bold text-sm transition-all ${
            theme === 'dark'
              ? 'border-[#333] text-gray-400 hover:bg-[#1a1a1a] hover:text-white'
              : 'border-gray-300 text-gray-500 hover:bg-gray-200 hover:text-gray-800'
          }`}
        >
          [ cancel ]
        </button>
        <button
          type="submit"
          className={`px-5 py-2.5 border rounded-lg font-bold text-sm transition-all ${
            theme === 'dark'
              ? 'border-[#f5a623] text-[#f5a623] hover:bg-[#f5a623] hover:text-black'
              : 'border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white'
          }`}
        >
          [ save & continue ]
        </button>
      </div>
    </form>
  );
};

export default ResumeEditor;
