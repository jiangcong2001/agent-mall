const mongoose = require('mongoose');
const config = require('../config');

let retries = 0;

async function connectDB() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('MongoDB connected');

    const Setting = require('./Setting');
    const existing = await Setting.findOne();
    if (!existing) {
      await Setting.create({});
      console.log('Default settings created');
    }
  } catch (err) {
    retries++;
    if (retries < 3) {
      console.log(`MongoDB connection failed (attempt ${retries}/3), retrying...`);
      await new Promise(r => setTimeout(r, 3000));
      return connectDB();
    }
    console.warn('MongoDB not available, starting without DB');
  }
}

module.exports = connectDB;
