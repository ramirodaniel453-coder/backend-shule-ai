const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Subject = require('../models/subject');

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Admin.deleteMany({});
    await Subject.deleteMany({});

    // Create admin user
    const adminUser = await User.create({
      name: process.env.ADMIN_NAME || 'School Administrator',
      email: process.env.ADMIN_EMAIL || 'admin@school.com',
      password: process.env.ADMIN_PASSWORD || 'Admin123!',
      role: 'admin',
      isActive: true
    });

    await Admin.create({
      user: adminUser._id,
      position: 'Head Administrator'
    });

    // Create subjects
    const subjects = [
      { name: 'Mathematics', code: 'MATH', category: 'compulsory' },
      { name: 'English', code: 'ENG', category: 'compulsory' },
      { name: 'Kiswahili', code: 'KISW', category: 'compulsory' },
      { name: 'Biology', code: 'BIO', category: 'science' },
      { name: 'Chemistry', code: 'CHEM', category: 'science' },
      { name: 'Physics', code: 'PHY', category: 'science' },
      { name: 'History', code: 'HIST', category: 'humanities' },
      { name: 'Geography', code: 'GEO', category: 'humanities' },
      { name: 'CRE', code: 'CRE', category: 'humanities' },
      { name: 'Business Studies', code: 'BUS', category: 'technical' },
      { name: 'Agriculture', code: 'AGRI', category: 'technical' },
      { name: 'Computer Studies', code: 'COMP', category: 'technical' }
    ];

    await Subject.insertMany(subjects);

    console.log('✅ Database seeded successfully');
    console.log('📧 Admin Email:', adminUser.email);
    console.log('🔑 Admin Password:', process.env.ADMIN_PASSWORD || 'Admin123!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
