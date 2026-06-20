import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import useStore from '../../store/useStore';

export default function OrderConfirm({ showToast }) {
  const location = useLocation();
  const navigate = useNavigate();
  const fetchCartCount = useStore(s => s.fetchCartCount);
  const { items, totalAmount } = location.state || {};
  const [address, setAddress] = useState({ name: '', phone: '', detail: '' });
  const [submitting, setSubmitting] = useState(false);

  if (!items || !items.length) {
    return <div className="page"><div className="empty">未选择商品</div></div>;
  }

  const handleSubmit = async () => {
    if (!address.name || !address.phone || !address.detail) {
      showToast('请填写完整收货信息', 'error');
      return;
    }
    try {
      setSubmitting(true);
      const orderItems = items.map(i => ({ productId: i.productId, quantity: i.quantity }));
      const res = await api.post('/orders', { items: orderItems, address });
      fetchCartCount();
      showToast('下单成功');
      navigate(`/order/${res.data.order._id}`);
    } catch (err) {
      showToast(err.msg || '下单失败', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const amount = totalAmount || items.reduce((s, i) => s + i.subtotal, 0);

  return (
    <div className="page" style={{ background: '#f5f5f5', paddingBottom: 100 }}>
      <div style={{ background: '#fff', padding: 16, marginBottom: 10 }}>
        <h3 style={{ marginBottom: 12, fontSize: 16 }}>收货信息</h3>
        <div className="form-group"><input className="form-input" placeholder="收货人姓名" value={address.name} onChange={e => setAddress({ ...address, name: e.target.value })} /></div>
        <div className="form-group"><input className="form-input" placeholder="手机号码" value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} /></div>
        <div className="form-group"><input className="form-input" placeholder="详细地址" value={address.detail} onChange={e => setAddress({ ...address, detail: e.target.value })} /></div>
      </div>

      <div style={{ background: '#fff', padding: 16, marginBottom: 10 }}>
        <h3 style={{ marginBottom: 12, fontSize: 16 }}>商品信息</h3>
        {items.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: idx < items.length - 1 ? '1px solid #f5f5f5' : 'none' }}>
            {item.image ? <img src={item.image} alt={item.name} style={{ width: 64, height: 64, borderRadius: 6, objectFit: 'cover' }} /> : <div style={{ width: 64, height: 64, borderRadius: 6, background: '#f0f0f0' }} />}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, marginBottom: 4 }}>{item.name}</div>
              <div className="flex-between">
                <span style={{ color: '#ff4d4f', fontWeight: 600 }}>&#165;{(item.price / 100).toFixed(2)}</span>
                <span style={{ color: '#999' }}>x{item.quantity}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', padding: '12px 16px', borderTop: '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <span style={{ fontSize: 12, color: '#999' }}>应付: </span>
          <span style={{ fontSize: 22, fontWeight: 700, color: '#ff4d4f' }}>&#165;{(amount / 100).toFixed(2)}</span>
        </div>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? '提交中...' : '提交订单'}
        </button>
      </div>
    </div>
  );
}
