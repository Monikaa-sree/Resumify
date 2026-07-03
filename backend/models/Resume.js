import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  name: { type: String, default: '' },
  title: { type: String, default: '' },
  contact: {
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' }
  },
  skills: { type: [String], default: [] },
  experience: [
    {
      role: { type: String, default: '' },
      company: { type: String, default: '' },
      dates: { type: String, default: '' },
      bullets: { type: [String], default: [] }
    }
  ],
  education: [
    {
      degree: { type: String, default: '' },
      institution: { type: String, default: '' },
      dates: { type: String, default: '' },
      percentage: { type: String, default: '' }
    }
  ],
  certifications: { type: [String], default: [] },
  achievements: { type: [String], default: [] },
  isPublished: { type: Boolean, default: false },
  updatedAt: { type: Date, default: Date.now }
});

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;
