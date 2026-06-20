const Setting = require('../models/Setting');

exports.getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    res.json({ code: 0, data: { settings } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) settings = new Setting({});

    const allowed = [
      'activeTemplate', 'templateTitle', 'orderExpireMinutes',
      'paySuccessRedirectUrl', 'autoReceiveDays', 'shareCardTitle',
      'shareCardIcon', 'customTexts', 'qrcodePayImage',
    ];

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        if (key === 'customTexts') {
          settings.customTexts = { ...settings.customTexts.toObject(), ...req.body.customTexts };
        } else {
          settings[key] = req.body[key];
        }
      }
    }
    await settings.save();
    res.json({ code: 0, data: { settings } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
