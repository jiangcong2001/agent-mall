import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function AdminCategories({ showToast }) {
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', sortOrder: 0 });

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { const res = await api.get('/admin/categories'); setCategories(res.data.categories); } catch (e) {}
  };

  const handleSave = async () => {
    try {
      if (editing) await api.put(`/admin/categories/${editing}`, form);
      else await api.post('/admin/categories', form);
      showToast('保存成功');
      setEditing(null);
      setForm({ name: '', sortOrder: 0 });
      load();
    } catch (err) { showToast(err.msg || '保存失败', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('确定删除吗？')) return;
    try { await api.delete(`/admin/categories/${id}`); showToast('已删除'); load(); }
    catch (err) { showToast(err.msg || '删除失败', 'error'); }
  };

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', padding: 16 }}>
      <div className="flex-between mb-16"><h2>分类管理</h2><Link to="/admin" className="text-sm text-muted">返回</Link></div>
      <button className="btn btn-primary" style={{ marginBottom: 12 }} onClick={() => { setEditing(null); setForm({ name: '', sortOrder: 0 }); }}>+ 新增分类</button>

      {(editing !== null) && (
        <div className="card" style={{ marginBottom: 12 }}>
          <div className="form-group"><label className="form-label">名称</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">排序</label><input className="form-input" type="number" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })} /></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={handleSave}>保存</button>
            <button className="btn btn-outline" onClick={() => setEditing(null)}>取消</button>
          </div>
        </div>
      )}

      {categories.map(c => (
        <div key={c._id} className="card flex-between">
          <span>{c.name} <span className="text-sm text-muted">排序: {c.sortOrder}</span></span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-outline" style={{ fontSize: 12, padding: '4px 12px' }} onClick={() => { setEditing(c._id); setForm({ name: c.name, sortOrder: c.sortOrder }); }}>编辑</button>
            <button className="btn btn-danger" style={{ fontSize: 12, padding: '4px 12px' }} onClick={() => handleDelete(c._id)}>删除</button>
          </div>
        </div>
      ))}
    </div>
  );
}
