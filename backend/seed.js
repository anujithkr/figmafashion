import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';
import connectDB from './config/db.js';

// Load environment variables
dotenv.config();

const seedAdmin = async () => {
  try {
    // Connect to database
    await connectDB();

    const adminEmail = 'admin@elegance.com';
    const adminPassword = 'admin12345password';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log(`[Seeder] Admin user already exists with email: ${adminEmail}`);
      process.exit(0);
    }

    // Create admin user
    const adminUser = await User.create({
      name: 'Boutique Administrator',
      email: adminEmail,
      password: adminPassword,
      role: 'admin'
    });

    console.log('\n==========================================');
    console.log('🎉 ADMIN USER SUCCESSFULLY SEEDED!');
    console.log('------------------------------------------');
    console.log(`Email:    ${adminUser.email}`);
    console.log(`Password: ${adminPassword}`);
    console.log('==========================================\n');
    
    process.exit(0);
  } catch (error) {
    console.error(`[Seeder Error] Failed to seed admin: ${error.message}`);
    process.exit(1);
  }
};

seedAdmin();
