import React, { useEffect, useState, Suspense } from 'react';
import api from '../services/api';
import useStore from '../store/useStore';
import templateRegistry from '../templates/registry';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const user = useStore(s => s.user);
  const settings = useStore(s => s.settings);
  const login = useStore(s => s.login);
  const fetchSettings = useStore(s => s.fetchSettings);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    fetchSettings();
    loadData();
  }, [selectedCategory]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [catRes, prodRes] = await Promise.all([
        api.get('/categories'),
        api.get('/products', { params: { categoryId: selectedCategory || undefined, pageSize: 50 } }),
      ]);
      setCategories(catRes.data.categories || []);
      setProducts(prodRes.data.products || []);
    } catch (err) {
      console.error('加载失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(prev => prev === catId ? null : catId);
  };

  const handleLogin = async () => {
    setShowLogin(true);
  };

  const doPhoneLogin = async () => {
    const phone = prompt('请输入手机号:');
    if (!phone) return;
    try {
      await login('phone', { phone });
      setShowLogin(false);
    } catch (err) {
      alert(err.msg || '登录失败');
    }
  };

  if (showLogin) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', background: '#fff' }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>&#x1f6cd;</div>
        <h2 style={{ marginBottom: 8, color: '#333' }}>五代付商城</h2>
        <p style={{ color: '#999', marginBottom: 24, fontSize: 13 }}>登录后享受代付购物体验</p>
        <button className="btn btn-primary" style={{ width: 240, marginBottom: 12 }} onClick={doPhoneLogin}>手机号登录</button>
        <button className="btn btn-outline" style={{ width: 240 }} onClick={() => setShowLogin(false)}>暂不登录，随便看看</button>
      </div>
    );
  }

  const activeTemplate = settings?.activeTemplate || 'pinduoduo';
  const TemplateComponent = templateRegistry[activeTemplate]?.component;

  if (!TemplateComponent) return <div className="loading">加载模板中...</div>;

  return (
    <div className="page">
      {!user && (
        <div style={{ background: '#ff6b35', color: '#fff', padding: 10, textAlign: 'center', fontSize: 13, cursor: 'pointer' }} onClick={handleLogin}>
          登录后可享受代付服务 &rarr;
        </div>
      )}
      <Suspense fallback={<div className="loading">加载模板中...</div>}>
        <TemplateComponent
          categories={categories}
          products={products}
          onCategoryChange={handleCategoryChange}
          loading={loading}
        />
      </Suspense>
    </div>
  );
}
