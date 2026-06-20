import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function AgentRecords() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { loadOrders(); }, [filter]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filter === 'yes') params.repaid = 'yes';
      if (filter === 'no') params.repaid = 'no';
      const res = await api.get('/agent/records', { params });
      setOrders(res.data.orders);
    } catch (err) {
      console.error('加载失败:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div style={{ padding: 16, background: '#fff', borderBottom: '1px solid #eee' }}>
        <h2 style={{ fontSize: 18 }}>代付记录</h2>
      </div>
      <div className="tabs">
        {[{ key: '', label: '全部' }, { key: 'no', label: '未还款' }, { key: 'yes', label: '已还款' }].map(t => (
          <div key={t.key} className={`tab ${filter === t.key ? 'active' : ''}`} onClick={() => setFilter(t.key)}>{t.label}</div>
        ))}
      </div>
      {loading ? <div className="loading">加载中...</div> : orders.length === 0 ? (
        <div className="empty"><p>暂无记录</p></div>
      ) : (
        orders.map(order => (
          <div key={order._id} className="card" onClick={() => navigate(`/order/${order._id}`)} style={{ cursor: 'pointer' }}>
            <div className="flex-between mb-8">
              <span className="text-sm text-muted">{order.userId?.nickName || '用户'}</span>
              <span className={`badge ${order.status === 'completed' ? 'badge-completed' : 'badge-warning'}`}>
                {order.status === 'completed' ? '已还款' : '未还款'}
              </span>
            </div>
            <div style={{ fontSize: 13, marginBottom: 8 }}>{order.items.map(i => i.name).join('、')}</div>
            <div className="flex-between">
              <span style={{ fontSize: 18, fontWeight: 700, color: '#ff4d4f' }}>&#165;{(order.totalAmount / 100).toFixed(2)}</span>
              <span className="text-sm text-muted">{new Date(order.paidAt).toLocaleString('zh-CN')}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
