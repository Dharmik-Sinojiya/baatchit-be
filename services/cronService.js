const cron = require('node-cron');
const Post = require('../models/Post');

const startCronJobs = () => {
  // Run every 5 minutes: expire posts whose expiresAt has passed
  cron.schedule('*/5 * * * *', async () => {
    try {
      const result = await Post.updateMany(
        {
          status: 'active',
          expiresAt: { $lt: new Date() },
        },
        { status: 'expired' }
      );

      if (result.modifiedCount > 0) {
        console.log(`⏰ Cron: Expired ${result.modifiedCount} post(s) at ${new Date().toISOString()}`);
      }
    } catch (error) {
      console.error('❌ Cron job error:', error.message);
    }
  });

  console.log('✅ Cron jobs started');
};

module.exports = { startCronJobs };
