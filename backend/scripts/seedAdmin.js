const mongoose = require('mongoose');
const User = require('../models/User');

async function seedAdmin() {
  try {
    console.log('Seeding sample users...');

    const sampleUsers = [
      {
        email: 'admin@example.com',
        password: 'admin123',
        name: 'Admin User',
        role: 'admin'
      },
      {
        email: 'manager@example.com',
        password: 'manager123',
        name: 'Manager User',
        role: 'manager'
      },
      {
        email: 'user@example.com',
        password: 'user123',
        name: 'Viewer User',
        role: 'viewer'
      }
    ];

    for (const userData of sampleUsers) {
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        let updated = false;
        if (existing.role !== userData.role) {
          existing.role = userData.role;
          updated = true;
        }
        if (existing.name !== userData.name) {
          existing.name = userData.name;
          updated = true;
        }
        existing.password = userData.password;
        updated = true;
        if (updated) {
          await existing.save();
          console.log(`Updated sample account: ${userData.email}`);
        }
        continue;
      }

      const entry = new User(userData);
      await entry.save();
      console.log(`Seeded ${userData.role} account: ${userData.email}`);
    }
  } catch (error) {
    console.error('Error seeding sample users:', error);
  }
}

module.exports = seedAdmin;