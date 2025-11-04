const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

// Load env vars
dotenv.config();

const setupDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    // Drop the users collection to start fresh
    try {
      await User.collection.drop();
      console.log('🗑️  Dropped existing users collection');
    } catch (err) {
      console.log('ℹ️  No existing users collection to drop');
    }

    // Create admin user
    console.log('\n📝 Creating admin user...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@library.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('✅ Admin user created!');
    console.log('   Email: admin@library.com');
    console.log('   Password: admin123');
    console.log('   Role: admin');

    // Create regular user
    console.log('\n📝 Creating regular user...');
    const user = await User.create({
      name: 'Regular User',
      email: 'user@library.com',
      password: 'user123',
      role: 'user'
    });
    console.log('✅ Regular user created!');
    console.log('   Email: user@library.com');
    console.log('   Password: user123');
    console.log('   Role: user');

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n⚠️  IMPORTANT: Please change these passwords after first login!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    process.exit(1);
  }
};

setupDatabase();

