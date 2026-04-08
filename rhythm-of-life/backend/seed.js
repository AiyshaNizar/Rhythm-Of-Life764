// Run once to create an admin account: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const exists = await User.findOne({ email: 'admin@rhythmoflife.com' });
  if (exists) { console.log('Admin already exists'); process.exit(0); }
  await User.create({
    name: 'Administrator',
    email: 'admin@rhythmoflife.com',
    password: 'Admin@123',
    role: 'admin',
    phone: '+1000000000'
  });
  console.log('Admin created: admin@rhythmoflife.com / Admin@123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
