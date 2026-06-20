const Product = require('../models/Product');
const Category = require('../models/Category');
const { paginate } = require('../utils/helpers');

exports.getProducts = async (req, res) => {
  try {
    const { keyword, page = 1, pageSize = 20 } = req.query;
    const filter = { isDeleted: false };
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ];
    }
    const total = await Product.countDocuments(filter);
    const products = await paginate(Product.find(filter).populate('categoryId', 'name').sort({ createdAt: -1 }), page, pageSize);
    res.json({ code: 0, data: { products, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.saveProduct = async (req, res) => {
  try {
    const { productId, name, description, price, categoryId, images, stock } = req.body;
    if (!name || price == null) return res.status(400).json({ code: 400, msg: '名称和价格不能为空' });

    if (productId) {
      const product = await Product.findByIdAndUpdate(productId, { name, description, price, categoryId, images, stock }, { new: true });
      return res.json({ code: 0, data: { product } });
    }
    const product = await Product.create({ name, description, price, categoryId, images, stock });
    res.json({ code: 0, data: { product } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.updateProductStatus = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!product) return res.status(404).json({ code: 404, msg: '商品不存在' });
    res.json({ code: 0, data: { product } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { isDeleted: true });
    res.json({ code: 0, msg: '删除成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.getCategories = async (req, res) => {
  const categories = await Category.find().sort({ sortOrder: 1 });
  res.json({ code: 0, data: { categories } });
};

exports.saveCategory = async (req, res) => {
  try {
    const { categoryId, name, icon, sortOrder } = req.body;
    if (!name) return res.status(400).json({ code: 400, msg: '分类名称不能为空' });
    if (categoryId) {
      const cat = await Category.findByIdAndUpdate(categoryId, { name, icon, sortOrder }, { new: true });
      return res.json({ code: 0, data: { category: cat } });
    }
    const cat = await Category.create({ name, icon, sortOrder });
    res.json({ code: 0, data: { category: cat } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const count = await Product.countDocuments({ categoryId: req.params.id, isDeleted: false });
    if (count > 0) return res.status(400).json({ code: 400, msg: `该分类下还有 ${count} 个商品，请先处理` });
    await Category.findByIdAndDelete(req.params.id);
    res.json({ code: 0, msg: '删除成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
