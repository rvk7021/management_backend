const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');

// Load env vars
dotenv.config();

const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@library.com' });
    if (adminExists) {
      console.log('Admin user already exists!');
      process.exit(0);
    }

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@library.com',
      password: 'admin123',
      role: 'admin'
    });

    console.log('✅ Admin user created successfully!');
    console.log('Email: admin@library.com');
    console.log('Password: admin123');
    console.log('\n⚠️  Please change the password after first login!');

    // Create regular user
    const userExists = await User.findOne({ email: 'user@library.com' });
    if (!userExists) {
      const user = await User.create({
        name: 'Regular User',
        email: 'user@library.com',
        password: 'user123',
        role: 'user'
      });

      console.log('\n✅ Regular user created successfully!');
      console.log('Email: user@library.com');
      console.log('Password: user123');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
};

createAdminUser();

