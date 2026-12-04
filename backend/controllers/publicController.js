const Project = require('../models/Project');
const Skill = require('../models/Skill');
const Experience = require('../models/Experience');
const Education = require('../models/Education');
const Certification = require('../models/Certification');
const Achievement = require('../models/Achievement');
const Message = require('../models/Message');
const GitHubStats = require('../models/GitHubStats');
const LeetCodeStats = require('../models/LeetCodeStats');
const SiteSettings = require('../models/SiteSettings');
const { contactSchema } = require('../validators/schemas');

// ---------------------------------------------------------------------------
// Shared query helpers (.lean() skips Mongoose document hydration = faster + lighter)
// ---------------------------------------------------------------------------
const queryProjects = () => Project.find().sort({ featured: -1, order: 1, createdAt: -1 }).lean();
const querySkills = () => Skill.find().sort({ category: 1, order: 1, name: 1 }).lean();
const queryExperience = () => Experience.find().sort({ order: 1, createdAt: -1 }).lean();
const queryEducation = () => Education.find().sort({ order: 1, createdAt: -1 }).lean();
const queryCertifications = () => Certification.find().sort({ order: 1, createdAt: -1 }).lean();
const queryAchievements = () => Achievement.find().sort({ order: 1, createdAt: -1 }).lean();
const queryGitHub = () => GitHubStats.findOne().sort({ updatedAt: -1 }).lean();
const queryLeetCode = () => LeetCodeStats.findOne().sort({ updatedAt: -1 }).lean();

const loadSettings = async () => {
  let settings = await SiteSettings.findOne().lean();
  if (!settings) {
    settings = (await SiteSettings.create({})).toObject();
  }
  return settings;
};

// The profile photo is stored as a base64 data URL (it can be several hundred KB). Sending it
// inside every /settings response made each page load heavy, so the public API exposes it as a
// small cacheable image URL instead. Admin endpoints still return the raw value for editing.
const AVATAR_PATH = '/api/settings/avatar';

const serializeSettings = (req, settings) => {
  const image = settings.profileImageUrl || '';
  if (!image.startsWith('data:')) return settings;

  const version = settings.updatedAt ? new Date(settings.updatedAt).getTime() : 0;
  return {
    ...settings,
    profileImageUrl: `${req.protocol}://${req.get('host')}${AVATAR_PATH}?v=${version}`,
  };
};

// Get all projects
const getProjects = async (req, res) => {
  try {
    const projects = await queryProjects();
    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Everything the public site needs, in ONE request (instead of 9), fetched in parallel
const getBootstrap = async (req, res) => {
  try {
    const [
      settings,
      projects,
      skills,
      experience,
      education,
      certifications,
      achievements,
      github,
      leetcode,
    ] = await Promise.all([
      loadSettings(),
      queryProjects(),
      querySkills(),
      queryExperience(),
      queryEducation(),
      queryCertifications(),
      queryAchievements(),
      queryGitHub(),
      queryLeetCode(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        settings: serializeSettings(req, settings),
        projects,
        skills,
        experience,
        education,
        certifications,
        achievements,
        github: github || null,
        leetcode: leetcode || null,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Serve the profile photo as a real image so browsers can cache it for a year (URL is versioned)
const getAvatar = async (req, res) => {
  try {
    const settings = await SiteSettings.findOne().select('profileImageUrl').lean();
    const image = settings?.profileImageUrl || '';
    const match = image.match(/^data:image\/(png|jpe?g|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/);

    if (!match) {
      return res.status(404).json({ success: false, message: 'No profile image set' });
    }

    res.set({
      'Content-Type': `image/${match[1] === 'jpg' ? 'jpeg' : match[1]}`,
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
    res.status(200).send(Buffer.from(match[2], 'base64'));
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single project by ID or Slug
const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    let project = await Project.findOne({ slug: id }).lean();
    if (!project) {
      project = await Project.findById(id).lean().catch(() => null);
    }
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    res.status(200).json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all skills
const getSkills = async (req, res) => {
  try {
    const skills = await querySkills();
    res.status(200).json({ success: true, data: skills });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all experience
const getExperience = async (req, res) => {
  try {
    const experience = await queryExperience();
    res.status(200).json({ success: true, data: experience });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all education
const getEducation = async (req, res) => {
  try {
    const education = await queryEducation();
    res.status(200).json({ success: true, data: education });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all certifications
const getCertifications = async (req, res) => {
  try {
    const certs = await queryCertifications();
    res.status(200).json({ success: true, data: certs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all achievements
const getAchievements = async (req, res) => {
  try {
    const achievements = await queryAchievements();
    res.status(200).json({ success: true, data: achievements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get GitHub stats from DB cache
const getGitHubStats = async (req, res) => {
  try {
    const stats = await queryGitHub();
    res.status(200).json({ success: true, data: stats || null });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get LeetCode stats from DB cache
const getLeetCodeStats = async (req, res) => {
  try {
    const stats = await queryLeetCode();
    res.status(200).json({ success: true, data: stats || null });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get site settings
const getSiteSettings = async (req, res) => {
  try {
    const settings = await loadSettings();
    res.status(200).json({ success: true, data: serializeSettings(req, settings) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Public contact endpoint
const postContact = async (req, res) => {
  try {
    const parseResult = contactSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parseResult.error.errors,
      });
    }

    const newMessage = await Message.create({
      name: req.body.name,
      email: req.body.email,
      subject: req.body.subject,
      message: req.body.message,
    });

    // Send async email notification via Nodemailer (non-blocking)
    const { sendContactNotification } = require('../services/emailService');
    sendContactNotification({
      name: req.body.name,
      email: req.body.email,
      subject: req.body.subject,
      message: req.body.message,
    }).catch((err) => console.error('[Contact Controller] Email trigger error:', err));

    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been sent successfully.',
      data: newMessage,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getBootstrap,
  getAvatar,
  getProjects,
  getProjectById,
  getSkills,
  getExperience,
  getEducation,
  getCertifications,
  getAchievements,
  getGitHubStats,
  getLeetCodeStats,
  getSiteSettings,
  postContact,
};
