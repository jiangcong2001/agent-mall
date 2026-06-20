const User = require('../models/User');
const { paginate } = require('../utils/helpers');

exports.getUsers = async (req, res) => {
  try {
    const { role, page = 1, pageSize = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    const total = await User.countDocuments(filter);
    const users = await paginate(User.find(filter).sort({ createdAt: -1 }), page, pageSize);
    res.json({ code: 0, data: { users, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { role, status } = req.body;
    const update = {};
    if (role) update.role = role;
    if (status) update.status = status;
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!user) return res.status(404).json({ code: 404, msg: '用户不存在' });
    res.json({ code: 0, data: { user } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
