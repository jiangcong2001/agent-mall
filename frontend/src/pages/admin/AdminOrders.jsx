import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const STATUSES = ['pending', 'paid', 'shipped', 'received', 'completed', 'cancelled', 'expired'];

export default function AdminOrders({ showToast }) {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => { load(); }, [status, page]);

  const load = async () => {
    try {
      const res = await api.get('/admin/orders', { params: { status: status || undefined, page, pageSize: 20 } });
      setOrders(res.data.orders);
      setTotal(res.data.total);
    } catch (e) { console.error(e); }
  };

  const handleShip = async (orderId) => {
    const company = prompt('快递公司:');
    if (!company) return;
    const trackingNo = prompt('快递单号:');
    if (!trackingNo) return;
    try {
      await api.put(`/admin/orders/${orderId}/ship`, { company, trackingNo });
      showToast('发货成功');
      load();
    } catch (err) { showToast(err.msg || '操作失败', 'error'); }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      showToast('状态已更新');
      load();
    } catch (err) { showToast(err.msg || '操作失败', 'error'); }
  };

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', padding: 16 }}>
      <div className="flex-between mb-16"><h2>订单管理</h2><Link to="/admin" className="text-sm text-muted">返回</Link></div>
      <div className="tabs" style={{ marginBottom: 12 }}>
        <div className={`tab ${!status ? 'active' : ''}`} onClick={() => setStatus('')}>全部</div>
        {STATUSES.map(s => (
          <div key={s} className={`tab ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>{s === 'pending' ? '待代付' : s === 'paid' ? '已代付' : s === 'shipped' ? '配送中' : s === 'received' ? '已收货' : s === 'completed' ? '已完成' : s === 'cancelled' ? '已取消' : '已过期'}</div>
        ))}
      </div>

      {orders.map(order => (
        <div key={order._id} className="card">
          <div className="flex-between mb-8">
            <div>
              <span className="text-sm">{order.orderNo}</span>
              <span className="text-sm text-muted ml-8">{order.userId?.nickName || '用户'}</span>
            </div>
            <span className={`badge badge-${order.status === 'expired' ? 'expired' : order.status === 'cancelled' ? 'cancelled' : order.status === 'pending' ? 'pending' : order.status === 'paid' ? 'paid' : order.status === 'shipped' ? 'shipped' : order.status === 'received' ? 'received' : 'completed'}`}>{STATUSES.includes(order.status) ? { pending: '待代付', paid: '已代付', shipped: '配送中', received: '已收货', completed: '已完成', cancelled: '已取消', expired: '已过期' }[order.status] : order.status}</span>
          </div>
          <div className="text-sm mb-8">{order.items.map(i => i.name).join('、')}</div>
          <div className="flex-between mb-8">
            <span style={{ fontWeight: 600, color: '#ff4d4f' }}>&#165;{(order.totalAmount / 100).toFixed(2)}</span>
            <span className="text-sm text-muted">{new Date(order.createdAt).toLocaleString('zh-CN')}</span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {order.status === 'paid' && <button className="btn btn-primary" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => handleShip(order._id)}>发货</button>}
            {order.status === 'pending' && <button className="btn btn-danger" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => handleStatusChange(order._id, 'cancelled')}>取消</button>}
          </div>
        </div>
      ))}

      {total > 20 && (
        <div className="flex-center" style={{ justifyContent: 'center', marginTop: 12 }}>
          <button className="btn btn-outline" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>上一页</button>
          <span className="text-sm text-muted" style={{ margin: '0 12px' }}>第 {page} 页 / 共 {Math.ceil(total / 20)} 页</span>
          <button className="btn btn-outline" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)}>下一页</button>
        </div>
      )}
    </div>
  );
}
