const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // MongoDB Atlas connection string from .env
    const mongoUri = process.env.MONGO_URI || "mongodb+srv://cosmicwatch:create@cluster0.mslcava.mongodb.net/asteroidDB?retryWrites=true&w=majority&appName=Cluster0";

    if (!mongoUri) {
      throw new Error('MONGO_URI environment variable is not set. Check your .env file.');
    }

    console.log('🔗 Connecting to MongoDB Atlas...');

    // Connect to MongoDB Atlas
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      // Connection pooling for better performance
      maxPoolSize: 10,
      minPoolSize: 5,
      // Atlas-specific options for reliability
      retryWrites: true,
      w: 'majority',
      // Connection timeout - faster failure detection
      serverSelectionTimeoutMS: 3000,
      // Socket timeout for queries
      socketTimeoutMS: 45000,
    });

    console.log('✅ MongoDB Atlas connected successfully!');
    console.log(`   📊 Connection Pool: max=10`);

    return true;
  } catch (error) {
    console.error('❌ MongoDB Atlas connection failed:');
    console.error(`   Error: ${error.message}`);
    console.log('\n⚠️  Using in-memory fallback for demo purposes');
    return false;
  }
};

module.exports = connectDB;

