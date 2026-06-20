const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const config = require('../config');

let retries = 0;

async function connectDB() {
  try {
    const mongoUri = config.mongodbUri;
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
    await initDefaults();
  } catch (err) {
    retries++;
    if (retries === 1) {
      console.log('MongoDB not accessible, starting in-memory MongoDB...');
      try {
        const mongod = await MongoMemoryServer.create();
        await mongoose.connect(mongod.getUri());
        console.log('In-memory MongoDB started');
        await initDefaults();
        return;
      } catch (e) {
        console.error('In-memory MongoDB also failed:', e.message);
      }
    }
    if (retries < 4) {
      console.log(`MongoDB connection failed (attempt ${retries}/4), retrying...`);
      await new Promise(r => setTimeout(r, 3000));
      return connectDB();
    }
    console.warn('MongoDB not available, starting without DB');
  }
}

async function initDefaults() {
  const Setting = require('./Setting');
  const User = require('./User');
  const Category = require('./Category');
  const Product = require('./Product');

  const existing = await Setting.findOne();
  if (existing) return;

  await Setting.create({});

  await User.create({ phone: 'admin', nickName: '管理员', role: 'admin' });
  await User.create({ phone: '13800000001', nickName: '测试代理', role: 'agent' });
  await User.create({ phone: '13800000002', nickName: '测试用户', role: 'user' });

  const cat1 = await Category.create({ name: '数码产品', sortOrder: 1 });
  const cat2 = await Category.create({ name: '服装鞋帽', sortOrder: 2 });
  const cat3 = await Category.create({ name: '美妆护肤', sortOrder: 3 });
  const cat4 = await Category.create({ name: '食品饮料', sortOrder: 4 });
  const cat5 = await Category.create({ name: '家居生活', sortOrder: 5 });

  const products = [
    { name: 'iPhone 15 Pro Max 256GB', description: '全新原封国行正品，钛金属原色', price: 899900, categoryId: cat1._id, stock: 50, images: ['https://picsum.photos/400/400?random=1'] },
    { name: 'MacBook Pro 14英寸 M3芯片', description: '2024款深空黑色，16GB+512GB', price: 1299900, categoryId: cat1._id, stock: 30, images: ['https://picsum.photos/400/400?random=2'] },
    { name: 'AirPods Pro 第二代', description: '主动降噪无线蓝牙耳机，USB-C接口', price: 189900, categoryId: cat1._id, stock: 100, images: ['https://picsum.photos/400/400?random=3'] },
    { name: '华为 Mate 60 Pro', description: '卫星通信，超可靠玄武架构', price: 699900, categoryId: cat1._id, stock: 40, images: ['https://picsum.photos/400/400?random=4'] },
    { name: 'Nike Air Jordan 1 芝加哥', description: '经典复刻，红白黑配色，真皮材质', price: 129900, categoryId: cat2._id, stock: 60, images: ['https://picsum.photos/400/400?random=5'] },
    { name: '北面 1996 羽绒服', description: '700蓬鹅绒填充，防风保暖经典款', price: 299900, categoryId: cat2._id, stock: 25, images: ['https://picsum.photos/400/400?random=6'] },
    { name: 'Adidas Yeezy 350 V2', description: 'Boost缓震科技，潮流百搭', price: 189900, categoryId: cat2._id, stock: 35, images: ['https://picsum.photos/400/400?random=7'] },
    { name: 'SK-II 神仙水 230ml', description: 'PITERA精华，日本原装进口', price: 99000, categoryId: cat3._id, stock: 80, images: ['https://picsum.photos/400/400?random=8'] },
    { name: '海蓝之谜 精华面霜 60ml', description: '深层修护滋养，奢华护肤体验', price: 189900, categoryId: cat3._id, stock: 20, images: ['https://picsum.photos/400/400?random=9'] },
    { name: '兰蔻 小黑瓶精华 50ml', description: '修护肌肤屏障，提亮肤色', price: 89900, categoryId: cat3._id, stock: 55, images: ['https://picsum.photos/400/400?random=10'] },
    { name: '贵州茅台酒 飞天53度 500ml', description: '酱香型白酒，送礼收藏佳品', price: 149900, categoryId: cat4._id, stock: 15, images: ['https://picsum.photos/400/400?random=11'] },
    { name: '瑞士莲 软心巧克力 600g', description: '进口精选，入口即化', price: 12900, categoryId: cat4._id, stock: 200, images: ['https://picsum.photos/400/400?random=12'] },
    { name: '三只松鼠 坚果大礼包 1.5kg', description: '7种坚果搭配，健康零食', price: 9900, categoryId: cat4._id, stock: 150, images: ['https://picsum.photos/400/400?random=13'] },
    { name: '戴森 V15 无绳吸尘器', description: '激光探测微尘，60分钟续航', price: 399900, categoryId: cat5._id, stock: 18, images: ['https://picsum.photos/400/400?random=14'] },
    { name: '小米 智能扫地机器人 2代', description: 'LDS激光导航，米家APP控制', price: 129900, categoryId: cat5._id, stock: 45, images: ['https://picsum.photos/400/400?random=15'] },
    { name: 'MUJI 超声波香薰机', description: '静音设计，卧室必备', price: 29900, categoryId: cat5._id, stock: 70, images: ['https://picsum.photos/400/400?random=16'] },
    { name: 'iPad Air M2芯片 11英寸', description: '全面屏设计，支持Apple Pencil Pro', price: 479900, categoryId: cat1._id, stock: 38, images: ['https://picsum.photos/400/400?random=17'] },
    { name: '雅诗兰黛 小棕瓶精华 50ml', description: '夜间修护，淡化细纹', price: 79900, categoryId: cat3._id, stock: 65, images: ['https://picsum.photos/400/400?random=18'] },
  ];

  for (const p of products) {
    await Product.create(p);
  }

  console.log('Demo data seeded: 3 users, 5 categories, 18 products');
}

module.exports = connectDB;
