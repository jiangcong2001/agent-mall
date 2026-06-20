import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function AdminUsers({ showToast }) {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');

  useEffect(() => { load(); }, [role]);

  const load = async () => {
    try { const res = await api.get('/admin/users', { params: { role: role || undefined } }); setUsers(res.data.users); } catch (e) {}
  };

  const handleRole = async (id, newRole) => {
    try { await api.put(`/admin/users/${id}`, { role: newRole }); showToast('角色已更新'); load(); } catch (err) { showToast(err.msg || '操作失败', 'error'); }
  };

  const handleStatus = async (id, newStatus) => {
    try { await api.put(`/admin/users/${id}`, { status: newStatus }); showToast('状态已更新'); load(); } catch (err) { showToast(err.msg || '操作失败', 'error'); }
  };

  const ROLES = { user: '普通用户', agent: '代付方', admin: '管理员' };

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', padding: 16 }}>
      <div className="flex-between mb-16"><h2>用户管理</h2><Link to="/admin" className="text-sm text-muted">返回</Link></div>
      <div className="tabs" style={{ marginBottom: 12 }}>
        {['', 'user', 'agent', 'admin'].map(r => (
          <div key={r} className={`tab ${role === r ? 'active' : ''}`} onClick={() => setRole(r)}>{r === '' ? '全部' : ROLES[r]}</div>
        ))}
      </div>
      {users.map(u => (
        <div key={u._id} className="card flex-between">
          <div>
            <div style={{ fontWeight: 600 }}>{u.nickName || u.phone || '用户'}</div>
            <div className="text-sm text-muted">{ROLES[u.role]} | {u.status === 'active' ? '正常' : '已禁用'}</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <select value={u.role} onChange={e => handleRole(u._id, e.target.value)} style={{ padding: '4px 8px', borderRadius: 4, border: '1px solid #ddd', fontSize: 12 }}>
              <option value="user">普通用户</option>
              <option value="agent">代付方</option>
              <option value="admin">管理员</option>
            </select>
            <button className={u.status === 'active' ? 'btn btn-danger' : 'btn btn-success'} style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => handleStatus(u._id, u.status === 'active' ? 'disabled' : 'active')}>
              {u.status === 'active' ? '禁用' : '启用'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
