const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ================= MONGODB CONNECTION =================

const MONGODB_URI =
  "mongodb+srv://dharmik2333:dharmik5400@clusterlcca.lf6sj.mongodb.net/baatchit?retryWrites=true&w=majority&appName=ClusterLCCA";

// ================= USER MODEL =================

const userSchema = new mongoose.Schema(
  {
    email: String,
    password: String,
    role: String,
    preferredCategories: [String],
    lastPostDate: Date,
    isActive: Boolean,
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

// ================= POST MODEL =================

const postSchema = new mongoose.Schema(
  {
    text: String,
    category: String,
    status: String,
    userId: mongoose.Schema.Types.ObjectId,
    isFlagged: Boolean,
    adminNote: String,
    expiresAt: Date,
    responseCount: Number,
  },
  { timestamps: true }
);

const Post = mongoose.model('Post', postSchema);

// ================= RESPONSE MODEL =================

const responseSchema = new mongoose.Schema(
  {
    postId: mongoose.Schema.Types.ObjectId,
    userId: mongoose.Schema.Types.ObjectId,
    text: String,
    isDeleted: Boolean,
    isFlagged: Boolean,
    aliasIndex: Number,
  },
  { timestamps: true }
);

const Response = mongoose.model('Response', responseSchema);

// ================= SAMPLE DATA =================

const categories = [
  'Stress',
  'Career',
  'Relationships',
  'Anxiety',
  'Family',
  'Grief',
  'Self-worth',
  'Loneliness',
  'Other',
];

const postTexts = [
  "I feel mentally exhausted after balancing studies and personal life every day.",
  "My relationship has become emotionally draining and I don't know what to do.",
  "I constantly feel anxious about my future and career opportunities.",
  "Lately I have been feeling lonely even when surrounded by people.",
  "Family pressure about my career is becoming too stressful for me.",
  "I lost someone important recently and it feels impossible to move on.",
  "I compare myself with others too much and it hurts my confidence.",
  "I struggle with overthinking every night before sleeping.",
  "Sometimes I feel like nobody really understands my emotions.",
  "I want to improve my mental health but don't know where to begin.",
  "The pressure of expectations is affecting my peace of mind daily.",
  "I feel disconnected from my friends and social circle lately.",
  "Work stress is making me emotionally tired and frustrated.",
  "I fear failure so much that I avoid trying new opportunities.",
  "I have been feeling emotionally numb for the past few weeks.",
  "I keep doubting my abilities and feel insecure most of the time.",
  "My academic workload is becoming very difficult to manage.",
  "I often feel isolated and don't know who to talk to anymore.",
  "The negativity around me is affecting my confidence badly.",
  "I feel stuck in life and don't know how to move forward.",
];

const responseTexts = [
  "You are stronger than you think. Keep going.",
  "Many people feel this way sometimes, you're not alone.",
  "Try sharing your feelings with someone you trust.",
  "Things may feel difficult now but they can improve slowly.",
  "Take one small step every day toward feeling better.",
  "Your emotions are completely valid and understandable.",
  "I hope you find peace and support very soon.",
  "Please don't be too hard on yourself during this phase.",
  "Sometimes resting mentally is also very important.",
  "You deserve kindness and emotional support.",
  "Talking openly can sometimes reduce emotional stress.",
  "Focus on progress instead of perfection.",
  "Healing takes time and patience.",
  "You are doing better than you realize.",
  "Stay hopeful even during difficult moments.",
];

// ================= SEED FUNCTION =================

async function seedDatabase() {
  try {
    // CONNECT DATABASE
    await mongoose.connect(MONGODB_URI);

    console.log('✅ MongoDB Connected');

    // CLEAR OLD DATA
    await User.deleteMany({});
    await Post.deleteMany({});
    await Response.deleteMany({});

    console.log('🗑 Old data deleted');

    // ================= CREATE USERS =================

    const users = [];

    for (let i = 1; i <= 10; i++) {
      const hashedPassword = await bcrypt.hash('password123', 12);

      const user = await User.create({
        email: `user${i}@gmail.com`,
        password: hashedPassword,
        role: i === 1 ? 'admin' : 'user',
        preferredCategories: [
          categories[Math.floor(Math.random() * categories.length)],
          categories[Math.floor(Math.random() * categories.length)],
        ],
        isActive: true,
      });

      users.push(user);
    }

    console.log('✅ 10 Users Created');

    // ================= CREATE POSTS =================

    const posts = [];

    for (let i = 0; i < 20; i++) {
      const post = await Post.create({
        text: postTexts[i],
        category:
          categories[Math.floor(Math.random() * categories.length)],
        status: 'active',
        userId: users[Math.floor(Math.random() * users.length)]._id,
        isFlagged: false,
        adminNote: '',
        expiresAt: new Date('2026-06-12T08:11:33.382+00:00'),
        responseCount: 0,
      });

      posts.push(post);
    }

    console.log('✅ 20 Posts Created');

    // ================= CREATE RESPONSES =================

    for (let i = 0; i < 50; i++) {
      const randomPost =
        posts[Math.floor(Math.random() * posts.length)];

      await Response.create({
        postId: randomPost._id,
        userId: users[Math.floor(Math.random() * users.length)]._id,
        text:
          responseTexts[
            Math.floor(Math.random() * responseTexts.length)
          ],
        isDeleted: false,
        isFlagged: false,
        aliasIndex: Math.floor(Math.random() * 10),
      });

      // UPDATE RESPONSE COUNT
      randomPost.responseCount += 1;
      await randomPost.save();
    }

    console.log('✅ 50 Responses Created');

    console.log('🎉 Database Seeded Successfully');

    process.exit();

  } catch (error) {
    console.log('❌ Error:', error);
    process.exit(1);
  }
}

// RUN FUNCTION
seedDatabase();