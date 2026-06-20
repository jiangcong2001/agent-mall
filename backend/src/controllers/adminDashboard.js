const Order = require('../models/Order');
const User = require('../models/User');
const PromoRecord = require('../models/PromoRecord');

exports.getDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      todayOrders, todayPayAmount, pendingOrders, totalUsers, totalAgents,
      sevenDayOrders, promoVisits, promoConversions,
    ] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.aggregate([
        { $match: { paidAt: { $gte: today }, status: { $in: ['paid', 'shipped', 'received', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.countDocuments({ status: 'pending' }),
      User.countDocuments({ role: 'user', status: 'active' }),
      User.countDocuments({ role: 'agent', status: 'active' }),
      Order.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
        { $sort: { _id: 1 } },
      ]),
      PromoRecord.countDocuments(),
      PromoRecord.countDocuments({ converted: true }),
    ]);

    res.json({
      code: 0,
      data: {
        todayOrders,
        todayPayAmount: todayPayAmount[0] ? todayPayAmount[0].total : 0,
        pendingOrders,
        totalUsers,
        totalAgents,
        sevenDayOrders,
        promoVisits,
        promoConversions,
      },
    });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.getPromoStats = async (req, res) => {
  try {
    const records = await PromoRecord.aggregate([
      { $group: { _id: '$promoCode', visits: { $sum: 1 }, conversions: { $sum: { $cond: [{ $eq: ['$converted', true] }, 1, 0] } } } },
      { $sort: { visits: -1 } },
    ]);
    res.json({
      code: 0,
      data: {
        records: records.map(r => ({ promoCode: r._id, ...r, conversionRate: r.visits > 0 ? (r.conversions / r.visits * 100).toFixed(1) + '%' : '0%' })),
      },
    });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
