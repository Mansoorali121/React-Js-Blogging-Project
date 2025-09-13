const mongoose = require('mongoose');
require('dotenv').config();

// Import User model
const User = require('./src/models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blogplatform', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function checkAllUsers() {
  try {
    console.log('=== CHECKING ALL USERS IN DATABASE ===\n');
    
    // Get ALL users (no filters)
    const allUsers = await User.find({}).select('username firstName lastName email role isActive createdAt');
    console.log('📊 Total users in database:', allUsers.length);
    console.log('\n🔍 All users:');
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.username || 'no_username'} - ${user.firstName || 'No'} ${user.lastName || 'Name'} (${user.email})`);
      console.log(`   Role: ${user.role || 'user'}, Active: ${user.isActive}, Created: ${user.createdAt?.toLocaleDateString()}`);
      console.log('');
    });

    console.log('\n=== CURRENT QUERY FILTERS ===');
    
    // Check users with current filter: isActive: true
    const activeUsers = await User.find({ isActive: true }).select('username firstName lastName role');
    console.log(`\n✅ Active users (isActive: true): ${activeUsers.length}`);
    activeUsers.forEach(user => {
      console.log(`   - ${user.username} (${user.role})`);
    });

    // Check users with current filter: isActive: true AND role != 'admin'
    const activeNonAdmins = await User.find({ 
      isActive: true,
      role: { $ne: 'admin' }
    }).select('username firstName lastName role');
    console.log(`\n👥 Active non-admin users: ${activeNonAdmins.length}`);
    activeNonAdmins.forEach(user => {
      console.log(`   - ${user.username} (${user.role})`);
    });

    // Check admin users
    const adminUsers = await User.find({ role: 'admin' }).select('username firstName lastName isActive');
    console.log(`\n👑 Admin users: ${adminUsers.length}`);
    adminUsers.forEach(user => {
      console.log(`   - ${user.username} (Active: ${user.isActive})`);
    });

    // Check users without isActive field or isActive: false
    const inactiveUsers = await User.find({ 
      $or: [
        { isActive: { $ne: true } },
        { isActive: { $exists: false } }
      ]
    }).select('username firstName lastName role isActive');
    console.log(`\n❌ Inactive or undefined isActive users: ${inactiveUsers.length}`);
    inactiveUsers.forEach(user => {
      console.log(`   - ${user.username} (${user.role}) - isActive: ${user.isActive}`);
    });

    console.log('\n=== RECOMMENDATIONS ===');
    if (activeNonAdmins.length === 0) {
      console.log('🔧 No users match current criteria. Consider:');
      console.log('   1. Setting isActive: true for your real users');
      console.log('   2. Including admin users in the writers list');
      console.log('   3. Removing the isActive filter');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error checking users:', error);
    process.exit(1);
  }
}

checkAllUsers();
