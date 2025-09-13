const mongoose = require('mongoose');
require('dotenv').config();

// Import User model
const User = require('./src/models/User');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blogplatform', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function createTestUsers() {
  try {
    console.log('Creating test users...');
    
    // Create test users
    const testUsers = [
      {
        username: 'john_doe',
        email: 'john@example.com',
        password: 'hashedPassword123', // In real app this would be properly hashed
        firstName: 'John',
        lastName: 'Doe',
        bio: 'Passionate writer and technology enthusiast',
        isActive: true,
        role: 'user',
        createdAt: new Date()
      },
      {
        username: 'jane_smith',
        email: 'jane@example.com',
        password: 'hashedPassword123',
        firstName: 'Jane',
        lastName: 'Smith',
        bio: 'Creative content creator and blogger',
        isActive: true,
        role: 'user',
        createdAt: new Date()
      },
      {
        username: 'mike_writer',
        email: 'mike@example.com',
        password: 'hashedPassword123',
        firstName: 'Mike',
        lastName: 'Writer',
        bio: 'Professional journalist and storyteller',
        isActive: true,
        role: 'user',
        createdAt: new Date()
      }
    ];

    // Insert users
    for (let userData of testUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        console.log(`Created user: ${userData.username}`);
      } else {
        console.log(`User already exists: ${userData.username}`);
      }
    }

    // Check current users in database
    const users = await User.find({ isActive: true, role: { $ne: 'admin' } }).select('username firstName lastName bio');
    console.log('\nActive non-admin users in database:');
    console.log(users);
    
    // Test the writers endpoint query
    const writers = await User.aggregate([
      { $match: { isActive: true, role: { $ne: 'admin' } } },
      {
        $lookup: {
          from: 'blogs',
          let: { userId: '$_id' },
          pipeline: [
            { 
              $match: { 
                $expr: { $eq: ['$author', '$$userId'] },
                status: 'published',
                isVisible: true
              }
            },
            { $count: 'count' }
          ],
          as: 'blogStats'
        }
      },
      {
        $addFields: {
          blogsCount: { $ifNull: [{ $arrayElemAt: ['$blogStats.count', 0] }, 0] },
          followersCount: { $size: { $ifNull: ['$followers', []] } },
          followingCount: { $size: { $ifNull: ['$followedUsers', []] } }
        }
      },
      {
        $project: {
          password: 0,
          email: 0,
          resetPasswordToken: 0,
          resetPasswordExpires: 0,
          emailVerificationToken: 0,
          blogStats: 0
        }
      },
      { 
        $addFields: {
          stats: {
            blogsCount: '$blogsCount',
            followersCount: '$followersCount',
            followingCount: '$followingCount'
          }
        }
      },
      { $sort: { blogsCount: -1, followersCount: -1 } },
      { $limit: 12 }
    ]);

    console.log('\nWriters query result:');
    console.log(writers);

    console.log('\nTest completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error creating test users:', error);
    process.exit(1);
  }
}

createTestUsers();
