import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function AgentCenter({ showToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { loadOrders(); }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/agent/pending-orders');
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
        <h2 style={{ fontSize: 18 }}>代付中心</h2>
        <p className="text-sm text-muted mt-8">选择需要代付的订单</p>
      </div>
      {loading ? <div className="loading">加载中...</div> : orders.length === 0 ? (
        <div className="empty"><div className="empty-icon">&#x2705;</div><p>暂无待代付订单</p></div>
      ) : (
        orders.map(order => (
          <div key={order._id} className="card" onClick={() => navigate(`/order/${order._id}`)} style={{ cursor: 'pointer' }}>
            <div className="flex-between mb-8">
              <div>
                <span className="text-sm text-muted">{order.userId?.nickName || '用户'}</span>
                <span className="text-sm text-muted ml-8">{new Date(order.createdAt).toLocaleString('zh-CN')}</span>
              </div>
              <span className="badge badge-pending">待代付</span>
            </div>
            <div style={{ fontSize: 13, marginBottom: 8 }}>{order.items.map(i => i.name).join('、')}</div>
            <div className="flex-between">
              <span style={{ fontSize: 18, fontWeight: 700, color: '#ff4d4f' }}>&#165;{(order.totalAmount / 100).toFixed(2)}</span>
              <span className="text-sm text-muted">{order.items.reduce((s, i) => s + i.quantity, 0)}件</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
