import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useStore from '../store/useStore';

export default function ProductDetail({ showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchCartCount = useStore(s => s.fetchCartCount);

  useEffect(() => { loadProduct(); }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/products/${id}`);
      setProduct(res.data.product);
    } catch (err) {
      console.error('加载失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyNow = () => {
    if (!product || product.stock <= 0) return;
    navigate('/order/confirm', { state: { items: [{ productId: product._id, name: product.name, price: product.price, image: product.images[0] || '', quantity: 1, subtotal: product.price }], totalAmount: product.price } });
  };

  const handleAddToCart = async () => {
    try {
      await api.post('/cart', { productId: product._id, quantity: 1 });
      fetchCartCount();
      showToast('已加入购物车');
    } catch (err) {
      showToast(err.msg || '添加失败', 'error');
    }
  };

  if (loading) return <div className="loading">加载中...</div>;
  if (!product) return <div className="empty">商品不存在</div>;

  return (
    <div className="page" style={{ background: '#fff' }}>
      <div style={{ position: 'relative' }}>
        {product.images[0] ? (
          <img src={product.images[0]} alt={product.name} style={{ width: '100%', height: 320, objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '100%', height: 320, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>&#x1f4e6;</div>
        )}
        <button onClick={() => navigate(-1)} style={{ position: 'absolute', top: 12, left: 12, width: 36, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,0.4)', border: 'none', color: '#fff', fontSize: 18, cursor: 'pointer' }}>&larr;</button>
      </div>

      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 8, color: '#333', lineHeight: 1.4 }}>{product.name}</div>
        <div className="flex-between" style={{ marginBottom: 16 }}>
          <span style={{ fontSize: 28, fontWeight: 700, color: '#ff4d4f' }}>&#165;{(product.price / 100).toFixed(2)}</span>
          <span style={{ fontSize: 13, color: '#999' }}>{product.stock > 0 ? `库存 ${product.stock}` : '已售罄'}</span>
        </div>

        <div style={{ background: '#fafafa', borderRadius: 8, padding: 12, marginBottom: 16 }}>
          <div style={{ fontSize: 13, color: '#666', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{product.description || '暂无描述'}</div>
        </div>
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', padding: '12px 16px', borderTop: '1px solid #eee', display: 'flex', gap: 10, paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={handleAddToCart} disabled={product.stock <= 0}>加入购物车</button>
        <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleBuyNow} disabled={product.stock <= 0}>{product.stock <= 0 ? '已售罄' : '立即下单'}</button>
      </div>
    </div>
  );
}
