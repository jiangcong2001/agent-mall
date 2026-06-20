import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import useStore from '../../store/useStore';

const PAY_CHANNELS = [
  { key: 'wechat', name: '微信支付', icon: '&#x1f4f1;', color: '#07c160' },
  { key: 'alipay', name: '支付宝', icon: '&#x1f4b0;', color: '#1677ff' },
  { key: 'yipay', name: '易支付', icon: '&#x1f4b3;', color: '#ff6b35' },
  { key: 'mapay', name: '码支付', icon: '&#x1f4bb;', color: '#722ed1' },
  { key: 'qrcode', name: '个人收款码', icon: '&#x1f4f7;', color: '#999' },
];

const STATUS_BADGE = {
  pending: 'badge-pending', paid: 'badge-paid', shipped: 'badge-shipped',
  received: 'badge-received', completed: 'badge-completed', cancelled: 'badge-cancelled', expired: 'badge-expired',
};

const STATUS_LABEL = {
  pending: '待代付', paid: '已代付', shipped: '配送中', received: '已收货',
  completed: '已完成', cancelled: '已取消', expired: '已过期',
};

export default function OrderDetail({ showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useStore(s => s.user);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payAction, setPayAction] = useState('agent_pay'); // 'agent_pay' or 'user_repay'

  useEffect(() => { loadOrder(); }, [id]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.order);
    } catch (err) {
      console.error('加载订单失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('确定取消订单吗？')) return;
    try {
      await api.put(`/orders/${id}/cancel`);
      showToast('订单已取消');
      loadOrder();
    } catch (err) {
      showToast(err.msg || '操作失败', 'error');
    }
  };

  const handleAgentPay = async (channel) => {
    try {
      await api.post('/agent/pay', { orderId: order._id, channel });
      setShowPayModal(false);
      showToast('代付成功');
      loadOrder();
    } catch (err) {
      showToast(err.msg || '代付失败', 'error');
    }
  };

  const handleRepay = async (channel) => {
    try {
      await api.post('/repay', { orderId: order._id, channel });
      setShowPayModal(false);
      showToast('还款成功');
      loadOrder();
    } catch (err) {
      showToast(err.msg || '还款失败', 'error');
    }
  };

  const handleConfirmReceive = async () => {
    if (!confirm('确认已收到商品吗？')) return;
    try {
      await api.put(`/orders/${id}/confirm`);
      showToast('确认收货成功');
      loadOrder();
    } catch (err) {
      showToast(err.msg || '操作失败', 'error');
    }
  };

  if (loading) return <div className="loading">加载中...</div>;
  if (!order) return <div className="empty">订单不存在</div>;

  const isAgent = user?.role === 'agent';

  return (
    <div className="page" style={{ background: '#f5f5f5', paddingBottom: 100 }}>
      <div className="card">
        <div className="flex-between mb-8">
          <span className={`badge ${STATUS_BADGE[order.status]}`} style={{ fontSize: 14 }}>{STATUS_LABEL[order.status]}</span>
          <span className="text-sm text-muted">订单号: {order.orderNo}</span>
        </div>

        {order.status === 'shipped' && order.shipping && (
          <div className="mt-8" style={{ background: '#f0f9ff', padding: 10, borderRadius: 8, fontSize: 13 }}>
            <div>快递: {order.shipping.company || '已发货'}</div>
            {order.shipping.trackingNo && <div>单号: {order.shipping.trackingNo}</div>}
          </div>
        )}
      </div>

      <div className="card">
        <h4 className="mb-8" style={{ fontSize: 15 }}>收货信息</h4>
        <div style={{ fontSize: 14, lineHeight: 1.8 }}>
          <div>{order.address.name} {order.address.phone}</div>
          <div className="text-muted">{order.address.detail}</div>
        </div>
      </div>

      <div className="card">
        <h4 className="mb-8" style={{ fontSize: 15 }}>商品信息</h4>
        {order.items.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: idx < order.items.length - 1 ? '1px solid #f5f5f5' : 'none' }}>
            {item.image ? <img src={item.image} alt="" style={{ width: 64, height: 64, borderRadius: 6, objectFit: 'cover' }} /> : null}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, marginBottom: 4 }}>{item.name}</div>
              <div className="flex-between">
                <span style={{ color: '#ff4d4f', fontWeight: 600 }}>&#165;{(item.price / 100).toFixed(2)}</span>
                <span className="text-muted">x{item.quantity}</span>
              </div>
            </div>
          </div>
        ))}
        <div className="flex-between mt-8" style={{ fontSize: 16 }}>
          <span>合计</span>
          <span style={{ color: '#ff4d4f', fontWeight: 700 }}>&#165;{(order.totalAmount / 100).toFixed(2)}</span>
        </div>
      </div>

      {order.agentName && (
        <div className="card">
          <div className="text-sm text-muted">代付方: {order.agentName}</div>
          {order.payChannel && <div className="text-sm text-muted mt-8">支付渠道: {order.payChannel}</div>}
        </div>
      )}

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', padding: '12px 16px', borderTop: '1px solid #eee', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        {order.status === 'pending' && !isAgent && (
          <button className="btn btn-danger" onClick={handleCancel}>取消订单</button>
        )}
        {order.status === 'pending' && isAgent && (
          <button className="btn btn-primary" onClick={() => { setPayAction('agent_pay'); setShowPayModal(true); }}>确认代付</button>
        )}
        {order.status === 'shipped' && (
          <button className="btn btn-primary" onClick={handleConfirmReceive}>确认收货</button>
        )}
        {order.status === 'received' && (
          <button className="btn btn-primary" onClick={() => { setPayAction('user_repay'); setShowPayModal(true); }}>确认还款</button>
        )}
      </div>

      {showPayModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ background: '#fff', borderRadius: '16px 16px 0 0', padding: 20, width: '100%' }}>
            <div className="flex-between" style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 17 }}>选择支付方式</h3>
              <button onClick={() => setShowPayModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#999' }}>&times;</button>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#ff4d4f', marginBottom: 16 }}>&#165;{(order.totalAmount / 100).toFixed(2)}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {PAY_CHANNELS.map(ch => (
                <button key={ch.key} onClick={() => payAction === 'agent_pay' ? handleAgentPay(ch.key) : handleRepay(ch.key)}
                  style={{ padding: 16, border: '1px solid #eee', borderRadius: 10, background: '#fff', cursor: 'pointer', textAlign: 'center' }}>
                  <div style={{ fontSize: 28, marginBottom: 6 }} dangerouslySetInnerHTML={{ __html: ch.icon }} />
                  <div style={{ fontSize: 12, color: ch.color }}>{ch.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
