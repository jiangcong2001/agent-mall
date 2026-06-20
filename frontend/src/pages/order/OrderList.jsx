import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const STATUS_TABS = [
  { key: '', label: '全部' },
  { key: 'pending', label: '待代付' },
  { key: 'paid', label: '已代付' },
  { key: 'shipped', label: '配送中' },
  { key: 'received', label: '已收货' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' },
  { key: 'expired', label: '已过期' },
];

const STATUS_BADGE = {
  pending: 'badge-pending',
  paid: 'badge-paid',
  shipped: 'badge-shipped',
  received: 'badge-received',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
  expired: 'badge-expired',
};

const STATUS_LABEL = {
  pending: '待代付',
  paid: '已代付',
  shipped: '配送中',
  received: '已收货',
  completed: '已完成',
  cancelled: '已取消',
  expired: '已过期',
};

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadOrders(); }, [activeTab, page]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders', { params: { status: activeTab || undefined, page, pageSize: 20 } });
      setOrders(res.data.orders);
      setTotal(res.data.total);
    } catch (err) {
      console.error('加载订单失败:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="tabs">
        {STATUS_TABS.map(tab => (
          <div key={tab.key} className={`tab ${activeTab === tab.key ? 'active' : ''}`} onClick={() => { setActiveTab(tab.key); setPage(1); }}>
            {tab.label}
          </div>
        ))}
      </div>
      {loading ? <div className="loading">加载中...</div> : orders.length === 0 ? (
        <div className="empty"><div className="empty-icon">&#x1f4cb;</div><p>暂无订单</p></div>
      ) : (
        orders.map(order => (
          <Link key={order._id} to={`/order/${order._id}`} className="card">
            <div className="flex-between mb-8">
              <span className="text-sm text-muted">订单号: {order.orderNo}</span>
              <span className={`badge ${STATUS_BADGE[order.status]}`}>{STATUS_LABEL[order.status]}</span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {order.items[0]?.image ? (
                <img src={order.items[0].image} alt="" style={{ width: 64, height: 64, borderRadius: 6, objectFit: 'cover' }} />
              ) : null}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, marginBottom: 4, lineHeight: 1.4 }}>
                  {order.items.map(i => i.name).join('、')}
                </div>
                <div className="flex-between">
                  <span style={{ fontWeight: 600, color: '#ff4d4f' }}>&#165;{(order.totalAmount / 100).toFixed(2)}</span>
                  <span className="text-sm text-muted">{order.items.reduce((s, i) => s + i.quantity, 0)}件</span>
                </div>
              </div>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}
