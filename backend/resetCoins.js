// Utility to reset user coins and clear Redis cache
import mongoose from "mongoose";
import redis from "./shared/redis/redis.js";
import User from "./services/auth/models/user.models.js";
import dotenv from "dotenv";

dotenv.config();

const resetUserCoins = async (email, newCoins = 150) => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Find and update user
    const user = await User.findOne({ email });
    if (!user) {
      console.log("❌ User not found");
      return;
    }

    console.log(`📝 Found user: ${user.name} (${user.email})`);
    console.log(`💰 Old coins: ${user.interviewCoin}`);

    user.interviewCoin = newCoins;
    await user.save();

    console.log(`✅ Updated coins: ${user.interviewCoin}`);

    // Clear all Redis sessions for this user (optional - forces re-login)
    const keys = await redis.keys("session:*");
    for (const key of keys) {
      const session = await redis.get(key);
      const data = JSON.parse(session);
      if (data.email === email) {
        await redis.del(key);
        console.log(`🗑️  Cleared Redis session: ${key}`);
      }
    }

    console.log("✅ Done! User coins have been reset.");
    console.log("⚠️  User needs to log out and log back in to see updated coins.");

    await mongoose.disconnect();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

// Get email from command line argument
const email = process.argv[2];
const coins = process.argv[3] || 150;

if (!email) {
  console.log("Usage: node resetCoins.js <email> [coins]");
  console.log("Example: node resetCoins.js user@gmail.com 150");
  process.exit(1);
}

resetUserCoins(email, parseInt(coins));
