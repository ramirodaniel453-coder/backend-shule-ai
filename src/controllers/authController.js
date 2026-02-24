const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Parent = require('../models/Parent');
const Student = require('../models/Student');
const Admin = require('../models/Admin');
const ApprovalRequest = require('../models/ApprovalRequest');
const Alert = require('../models/Alert');
const timeService = require('../services/timeService');
const { sendEmail } = require('../services/emailService');
const jwt = require('jsonwebtoken');

// @desc    Login
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated. Contact administrator.'
      });
    }

    user.lastLogin = timeService.now();
    await user.save();

    const token = user.generateAuthToken();

    // Get role-specific profile
    let profile = null;
    switch (user.role) {
      case 'admin':
        profile = await Admin.findOne({ user: user._id });
        break;
      case 'teacher':
        profile = await Teacher.findOne({ user: user._id });
        break;
      case 'parent':
        profile = await Parent.findOne({ user: user._id }).populate('children');
        break;
      case 'student':
        profile = await Student.findOne({ user: user._id }).populate('parentIds');
        break;
    }

    res.json({
      success: true,
      data: {
        token,
        user: user.getPublicProfile(),
        profile
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// @desc    Teacher Signup
// @route   POST /api/auth/teacher/signup
// @access  Public
const teacherSignup = async (req, res) => {
  try {
    const { name, email, password, phone, subjects, qualification } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: 'teacher',
      phone,
      isActive: false
    });

    // Create teacher profile
    const teacher = await Teacher.create({
      user: user._id,
      subjects: subjects || [],
      qualification,
      approvalStatus: 'pending'
    });

    // Create approval request
    await ApprovalRequest.create({
      userId: user._id,
      role: 'teacher',
      data: { name, email, subjects, qualification }
    });

    // Notify admin
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      await Alert.create({
        userId: admin._id,
        type: 'system',
        severity: 'info',
        title: 'New Teacher Signup',
        message: `${name} has requested to join as a teacher.`
      });
    }

    res.status(201).json({
      success: true,
      message: 'Signup successful! Your account is pending approval.',
      data: { name, email, status: 'pending' }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Signup failed',
      error: error.message
    });
  }
};

// @desc    Parent Signup
// @route   POST /api/auth/parent/signup
// @access  Public
const parentSignup = async (req, res) => {
  try {
    const { name, email, password, phone, childAdmissionNumber, relationship } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Find child
    const child = await Student.findOne({ admissionNumber: childAdmissionNumber });
    if (!child) {
      return res.status(404).json({
        success: false,
        message: 'Child not found with this admission number'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: 'parent',
      phone,
      isActive: true
    });

    // Create parent profile
    const parent = await Parent.create({
      user: user._id,
      children: [child._id],
      relationship: relationship || 'guardian',
      emergencyContact: phone
    });

    // Update child
    child.parentIds.push(parent._id);
    await child.save();

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      data: {
        name: user.name,
        email: user.email,
        parentId: parent.parentId
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Signup failed',
      error: error.message
    });
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
const logout = (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    let profile = null;
    switch (user.role) {
      case 'admin':
        profile = await Admin.findOne({ user: user._id });
        break;
      case 'teacher':
        profile = await Teacher.findOne({ user: user._id });
        break;
      case 'parent':
        profile = await Parent.findOne({ user: user._id }).populate('children');
        break;
      case 'student':
        profile = await Student.findOne({ user: user._id });
        break;
    }

    res.json({
      success: true,
      data: {
        user: user.getPublicProfile(),
        profile
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get user',
      error: error.message
    });
  }
};

module.exports = {
  login,
  teacherSignup,
  parentSignup,
  logout,
  getMe
};
