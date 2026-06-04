/**
 * Baatchit — Admin Seed Script
 * Usage: node scripts/seedAdmin.js
 *
 * Creates an admin user or upgrades an existing user to admin role.
 * Run ONCE after setting up your MongoDB connection.
 */

require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@baatchit.app';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@12345';

const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  role: { type: String, default: 'user' },
  preferredCategories: { type: [String], default: [] },
  lastPostDate: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const existing = await User.findOne({ email: ADMIN_EMAIL });

    if (existing) {
      await User.updateOne({ email: ADMIN_EMAIL }, { role: 'admin' });
      console.log(`✅ User ${ADMIN_EMAIL} upgraded to admin.`);
    } else {
      const hashed = await bcrypt.hash(ADMIN_PASSWORD, 12);
      await User.create({
        email: ADMIN_EMAIL,
        password: hashed,
        role: 'admin',
        preferredCategories: ['Stress', 'Anxiety', 'Relationships', 'Career'],
      });
      console.log(`✅ Admin created: ${ADMIN_EMAIL}`);
      console.log(`   Password: ${ADMIN_PASSWORD}`);
      console.log(`   ⚠️  Change this password immediately after first login!`);
    }

    await mongoose.disconnect();
    console.log('✅ Done. Admin seed complete.');
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seed();
