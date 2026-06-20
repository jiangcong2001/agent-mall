const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    res.json({ code: 0, data: { items: cart ? cart.items : [] } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findOne({ _id: productId, status: 'on', isDeleted: false });
    if (!product) return res.status(400).json({ code: 400, msg: '商品不存在或已下架' });
    if (product.stock < quantity) return res.status(400).json({ code: 400, msg: '库存不足' });

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) cart = new Cart({ userId: req.user._id, items: [] });

    const idx = cart.items.findIndex(i => i.productId.toString() === productId);
    if (idx >= 0) {
      cart.items[idx].quantity += quantity;
    } else {
      cart.items.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0] || '',
        quantity,
      });
    }
    cart.updatedAt = new Date();
    await cart.save();
    res.json({ code: 0, data: { cart } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ code: 404, msg: '购物车为空' });

    const idx = cart.items.findIndex(i => i.productId.toString() === productId);
    if (idx < 0) return res.status(404).json({ code: 404, msg: '商品不在购物车中' });

    if (quantity <= 0) {
      cart.items.splice(idx, 1);
    } else {
      cart.items[idx].quantity = quantity;
    }
    cart.updatedAt = new Date();
    await cart.save();
    res.json({ code: 0, data: { cart } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ code: 404, msg: '购物车为空' });

    cart.items = cart.items.filter(i => i.productId.toString() !== productId);
    cart.updatedAt = new Date();
    await cart.save();
    res.json({ code: 0, data: { cart } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
