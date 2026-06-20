const Product = require('../models/Product');
const Category = require('../models/Category');
const { paginate } = require('../utils/helpers');

exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ sortOrder: 1 });
    res.json({ code: 0, data: { categories } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const { categoryId, keyword, page = 1, pageSize = 20 } = req.query;
    const filter = { status: 'on', isDeleted: false };
    if (categoryId) filter.categoryId = categoryId;
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ];
    }
    const total = await Product.countDocuments(filter);
    const products = await paginate(Product.find(filter).sort({ createdAt: -1 }), page, pageSize);
    res.json({ code: 0, data: { products, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.getProductDetail = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, status: 'on', isDeleted: false });
    if (!product) return res.status(404).json({ code: 404, msg: '商品不存在或已下架' });
    res.json({ code: 0, data: { product } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
