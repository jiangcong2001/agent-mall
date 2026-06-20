import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setData(res.data)).catch(console.error);
  }, []);

  if (!data) return <div className="loading">加载中...</div>;

  const chartData = {
    labels: data.sevenDayOrders?.map(d => d._id) || [],
    datasets: [{
      label: '订单数', data: data.sevenDayOrders?.map(d => d.count) || [],
      borderColor: '#ff6b35', tension: 0.3, fill: false,
    }],
  };

  const cards = [
    { label: '今日订单', value: data.todayOrders, color: '#ff6b35' },
    { label: '今日代付金额', value: `¥${(data.todayPayAmount / 100).toFixed(0)}`, color: '#52c41a' },
    { label: '待代付', value: data.pendingOrders, color: '#faad14' },
    { label: '总用户', value: data.totalUsers, color: '#1677ff' },
    { label: '总代付方', value: data.totalAgents, color: '#722ed1' },
  ];

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', padding: 16 }}>
      <h2 style={{ marginBottom: 16 }}>数据看板</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
        {cards.map(c => (
          <div key={c.label} style={{ background: '#fff', padding: 14, borderRadius: 10, textAlign: 'center' }}>
            <div className="text-sm text-muted">{c.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: c.color, marginTop: 6 }}>{c.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: '#fff', padding: 16, borderRadius: 10, marginBottom: 16 }}>
        <h4 style={{ marginBottom: 12 }}>近7天趋势</h4>
        <Line data={chartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link to="/admin/products" className="btn btn-outline" style={{ flex: 1, textAlign: 'center' }}>商品管理</Link>
        <Link to="/admin/categories" className="btn btn-outline" style={{ flex: 1, textAlign: 'center' }}>分类管理</Link>
        <Link to="/admin/orders" className="btn btn-outline" style={{ flex: 1, textAlign: 'center' }}>订单管理</Link>
        <Link to="/admin/users" className="btn btn-outline" style={{ flex: 1, textAlign: 'center' }}>用户管理</Link>
        <Link to="/admin/settings" className="btn btn-outline" style={{ flex: 1, textAlign: 'center' }}>系统配置</Link>
        <Link to="/" className="btn btn-outline" style={{ flex: 1, textAlign: 'center' }}>返回商城</Link>
      </div>
    </div>
  );
}
