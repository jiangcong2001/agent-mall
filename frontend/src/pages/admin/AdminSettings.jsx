import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const TEMPLATES = [
  { key: 'pinduoduo', name: '拼多多', color: '#e02e24' },
  { key: 'jd', name: '京东', color: '#c91623' },
  { key: 'meituan', name: '美团', color: '#ffd100' },
  { key: 'douyin', name: '抖音', color: '#111' },
  { key: 'dewu', name: '得物', color: '#000' },
];

export default function AdminSettings({ showToast }) {
  const [settings, setSettings] = useState(null);
  const [promoQR, setPromoQR] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { const res = await api.get('/admin/settings'); setSettings(res.data.settings); } catch (e) {}
  };

  const handleSave = async (field, value) => {
    try {
      await api.put('/admin/settings', { [field]: value });
      showToast('保存成功');
      load();
    } catch (err) { showToast(err.msg || '保存失败', 'error'); }
  };

  const handleGenerateQR = async () => {
    try {
      const res = await api.post('/admin/qrcode/generate');
      setPromoQR(res.data);
    } catch (err) { showToast('生成失败', 'error'); }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await api.post('/admin/upload', fd);
    await api.put('/admin/settings', { qrcodePayImage: res.data.url });
    showToast('上传成功');
    load();
  };

  if (!settings) return <div className="loading">加载中...</div>;

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', padding: 16 }}>
      <div className="flex-between mb-16"><h2>系统配置</h2><Link to="/admin" className="text-sm text-muted">返回</Link></div>

      <div className="card">
        <h4 style={{ marginBottom: 12 }}>当前模板</h4>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {TEMPLATES.map(t => (
            <button key={t.key}
              onClick={() => handleSave('activeTemplate', t.key)}
              style={{
                padding: '10px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600,
                background: settings.activeTemplate === t.key ? t.color : '#eee',
                color: settings.activeTemplate === t.key ? '#fff' : t.color,
              }}>
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h4 style={{ marginBottom: 12 }}>模板标题</h4>
        <div className="flex-center">
          <input className="form-input" value={settings.templateTitle} onChange={e => setSettings({ ...settings, templateTitle: e.target.value })} style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={() => handleSave('templateTitle', settings.templateTitle)}>保存</button>
        </div>
      </div>

      <div className="card">
        <h4 style={{ marginBottom: 12 }}>订单过期时间 (分钟)</h4>
        <div className="flex-center">
          <input className="form-input" type="number" value={settings.orderExpireMinutes} onChange={e => setSettings({ ...settings, orderExpireMinutes: parseInt(e.target.value) || 30 })} style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={() => handleSave('orderExpireMinutes', settings.orderExpireMinutes)}>保存</button>
        </div>
      </div>

      <div className="card">
        <h4 style={{ marginBottom: 12 }}>支付成功跳转 URL</h4>
        <div className="flex-center">
          <input className="form-input" value={settings.paySuccessRedirectUrl} onChange={e => setSettings({ ...settings, paySuccessRedirectUrl: e.target.value })} style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={() => handleSave('paySuccessRedirectUrl', settings.paySuccessRedirectUrl)}>保存</button>
        </div>
      </div>

      <div className="card">
        <h4 style={{ marginBottom: 12 }}>分享卡片标题</h4>
        <div className="flex-center">
          <input className="form-input" value={settings.shareCardTitle} onChange={e => setSettings({ ...settings, shareCardTitle: e.target.value })} style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={() => handleSave('shareCardTitle', settings.shareCardTitle)}>保存</button>
        </div>
      </div>

      <div className="card">
        <h4 style={{ marginBottom: 12 }}>个人收款码图片</h4>
        {settings.qrcodePayImage && <img src={settings.qrcodePayImage} alt="收款码" style={{ width: 200, marginBottom: 8, borderRadius: 8 }} />}
        <input type="file" accept="image/*" onChange={handleUpload} />
      </div>

      <div className="card">
        <h4 style={{ marginBottom: 12 }}>推广二维码</h4>
        <button className="btn btn-primary" onClick={handleGenerateQR}>生成推广二维码</button>
        {promoQR && (
          <div style={{ marginTop: 12, textAlign: 'center' }}>
            <img src={promoQR.qrcodeImage} alt="推广码" style={{ width: 200, margin: '0 auto 12px' }} />
            <div className="text-sm text-muted">推广码: {promoQR.promoCode}</div>
            <div className="text-sm text-muted">链接: {promoQR.url}</div>
          </div>
        )}
      </div>
    </div>
  );
}
