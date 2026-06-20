import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function AdminProducts({ showToast }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: 0, categoryId: '', images: [], stock: 0, status: 'on' });

  useEffect(() => { loadData(); }, [page]);

  const loadData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/admin/products', { params: { keyword, page, pageSize: 20 } }),
        api.get('/admin/categories'),
      ]);
      setProducts(prodRes.data.products);
      setTotal(prodRes.data.total);
      setCategories(catRes.data.categories);
    } catch (err) { console.error(err); }
  };

  const handleSave = async () => {
    try {
      if (editing) {
        await api.put(`/admin/products/${editing}`, form);
      } else {
        await api.post('/admin/products', form);
      }
      showToast('保存成功');
      setEditing(null);
      setForm({ name: '', description: '', price: 0, categoryId: '', images: [], stock: 0, status: 'on' });
      loadData();
    } catch (err) {
      showToast(err.msg || '保存失败', 'error');
    }
  };

  const handleEdit = (p) => {
    setEditing(p._id);
    setForm({ name: p.name, description: p.description, price: p.price, categoryId: p.categoryId?._id || p.categoryId, images: p.images, stock: p.stock, status: p.status });
  };

  const handleStatus = async (id, status) => {
    await api.patch(`/admin/products/${id}/status`, { status });
    showToast(status === 'on' ? '已上架' : '已下架');
    loadData();
  };

  const handleDelete = async (id) => {
    if (!confirm('确定删除吗？')) return;
    await api.delete(`/admin/products/${id}`);
    showToast('已删除');
    loadData();
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/admin/upload', formData);
    setForm(prev => ({ ...prev, images: [...prev.images, res.data.url] }));
    showToast('上传成功');
  };

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', padding: 16 }}>
      <div className="flex-between mb-16">
        <h2>商品管理</h2>
        <Link to="/admin" className="text-sm text-muted">返回</Link>
      </div>

      <div style={{ marginBottom: 12 }}>
        <input className="form-input" placeholder="搜索商品..." value={keyword} onChange={e => setKeyword(e.target.value)} onKeyDown={e => e.key === 'Enter' && loadData()} />
      </div>

      <button className="btn btn-primary" style={{ marginBottom: 12 }} onClick={() => { setEditing(null); setForm({ name: '', description: '', price: 0, categoryId: '', images: [], stock: 0, status: 'on' }); }}>
        + 新增商品
      </button>

      {(editing !== null) && (
        <div className="card" style={{ marginBottom: 12 }}>
          <h4 style={{ marginBottom: 12 }}>{editing ? '编辑商品' : '新增商品'}</h4>
          <div className="form-group"><label className="form-label">名称</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">描述</label><textarea className="form-input" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">价格 (分)</label><input className="form-input" type="number" value={form.price} onChange={e => setForm({ ...form, price: parseInt(e.target.value) || 0 })} /></div>
          <div className="form-group"><label className="form-label">分类</label>
            <select className="form-input" value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">选择分类</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">库存</label><input className="form-input" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} /></div>
          <div className="form-group"><label className="form-label">图片</label>
            <input type="file" accept="image/*" onChange={handleUpload} />
            {form.images.length > 0 && <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>{form.images.map((img, i) => <img key={i} src={img} alt="" style={{ width: 60, height: 60, borderRadius: 6, objectFit: 'cover' }} />)}</div>}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" onClick={handleSave}>保存</button>
            <button className="btn btn-outline" onClick={() => setEditing(null)}>取消</button>
          </div>
        </div>
      )}

      {products.map(p => (
        <div key={p._id} className="card">
          <div className="flex-between mb-8">
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{p.name}</div>
              <div className="text-sm text-muted">{(p.categoryId?.name || '未分类')} | &#165;{(p.price / 100).toFixed(2)} | 库存:{p.stock} | {p.status === 'on' ? '上架' : '下架'}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-outline" style={{ fontSize: 12, padding: '4px 12px' }} onClick={() => handleEdit(p)}>编辑</button>
            <button className="btn btn-outline" style={{ fontSize: 12, padding: '4px 12px' }} onClick={() => handleStatus(p._id, p.status === 'on' ? 'off' : 'on')}>{p.status === 'on' ? '下架' : '上架'}</button>
            <button className="btn btn-danger" style={{ fontSize: 12, padding: '4px 12px' }} onClick={() => handleDelete(p._id)}>删除</button>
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
