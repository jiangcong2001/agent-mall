const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Setting = require('../models/Setting');
const PromoRecord = require('../models/PromoRecord');
const { generateOrderNo, paginate } = require('../utils/helpers');

exports.createOrder = async (req, res) => {
  try {
    const { items, address, promoCode } = req.body;
    if (!items || !items.length) return res.status(400).json({ code: 400, msg: '请选择商品' });
    if (!address || !address.name || !address.phone || !address.detail) {
      return res.status(400).json({ code: 400, msg: '请填写完整收货信息' });
    }

    const settings = await Setting.findOne();
    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findOne({ _id: item.productId, status: 'on', isDeleted: false });
      if (!product) return res.status(400).json({ code: 400, msg: `商品 "${item.productId}" 不存在或已下架` });
      if (product.stock < item.quantity) {
        return res.status(400).json({ code: 400, msg: `"${product.name}" 库存不足` });
      }
      const subtotal = product.price * item.quantity;
      totalAmount += subtotal;
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0] || '',
        quantity: item.quantity,
        subtotal,
      });
    }

    for (const item of items) {
      const result = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!result) return res.status(400).json({ code: 400, msg: `"${item.productId}" 库存不足` });
    }

    const expireMinutes = settings ? settings.orderExpireMinutes : 30;
    const orderNo = generateOrderNo();

    const order = await Order.create({
      orderNo,
      userId: req.user._id,
      items: orderItems,
      totalAmount,
      address,
      expireAt: new Date(Date.now() + expireMinutes * 60 * 1000),
      promoCode: promoCode || '',
    });

    if (promoCode) {
      await PromoRecord.findOneAndUpdate(
        { promoCode, converted: false },
        { converted: true, orderId: order._id },
        { sort: { createdAt: -1 } }
      );
    }

    await Cart.findOneAndUpdate({ userId: req.user._id }, { $set: { items: [], updatedAt: new Date() } });

    res.json({ code: 0, data: { order } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const { status, page = 1, pageSize = 20 } = req.query;
    const filter = { userId: req.user._id };
    if (status) filter.status = status;
    const total = await Order.countDocuments(filter);
    const orders = await paginate(Order.find(filter).sort({ createdAt: -1 }), page, pageSize);
    res.json({ code: 0, data: { orders, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.getOrderDetail = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('agentId', 'nickName avatarUrl')
      .populate('userId', 'nickName avatarUrl');
    if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });
    res.json({ code: 0, data: { order } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });
    if (order.status !== 'pending') {
      return res.status(400).json({ code: 400, msg: '仅待代付订单可取消' });
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    await order.save();

    res.json({ code: 0, data: { order } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.confirmReceive = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });
    if (order.status !== 'shipped') {
      return res.status(400).json({ code: 400, msg: '仅配送中订单可确认收货' });
    }
    order.status = 'received';
    order.receivedAt = new Date();
    await order.save();
    res.json({ code: 0, data: { order } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.getShareInfo = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });
    const settings = await Setting.findOne();
    res.json({
      code: 0,
      data: {
        title: settings ? settings.shareCardTitle || `订单 ${order.orderNo}` : `订单 ${order.orderNo}`,
        icon: settings ? settings.shareCardIcon || '' : '',
        desc: `待代付金额: ¥${(order.totalAmount / 100).toFixed(2)}`,
        link: `/order/${order._id}`,
      },
    });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
