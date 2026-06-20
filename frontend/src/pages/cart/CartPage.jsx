import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import useStore from '../../store/useStore';

export default function CartPage({ showToast }) {
  const [cart, setCart] = useState(null);
  const [checked, setChecked] = useState({});
  const navigate = useNavigate();
  const fetchCartCount = useStore(s => s.fetchCartCount);

  useEffect(() => { loadCart(); }, []);

  const loadCart = async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data);
    } catch (err) {
      console.error('加载购物车失败:', err);
    }
  };

  const handleQuantity = async (productId, qty) => {
    try {
      await api.put(`/cart/${productId}`, { quantity: qty });
      await loadCart();
      fetchCartCount();
    } catch (err) {
      showToast(err.msg || '操作失败', 'error');
    }
  };

  const handleRemove = async (productId) => {
    try {
      await api.delete(`/cart/${productId}`);
      await loadCart();
      fetchCartCount();
    } catch (err) {
      showToast(err.msg || '操作失败', 'error');
    }
  };

  const toggleCheck = (productId) => {
    setChecked(prev => ({ ...prev, [productId]: !prev[productId] }));
  };

  const toggleAll = () => {
    const allChecked = items.every(i => checked[i.productId]);
    const newChecked = {};
    if (!allChecked) items.forEach(i => { newChecked[i.productId] = true; });
    setChecked(newChecked);
  };

  const items = cart?.items || [];
  const checkedItems = items.filter(i => checked[i.productId]);
  const totalAmount = checkedItems.reduce((s, i) => s + i.price * i.quantity, 0);

  const handleCheckout = () => {
    if (checkedItems.length === 0) { showToast('请选择商品', 'error'); return; }
    const orderItems = checkedItems.map(i => ({
      productId: i.productId, name: i.name, price: i.price, image: i.image, quantity: i.quantity, subtotal: i.price * i.quantity
    }));
    navigate('/order/confirm', { state: { items: orderItems, totalAmount } });
  };

  if (!items.length) {
    return <div className="page"><div className="empty"><div className="empty-icon">&#x1f6d2;</div><p>购物车是空的</p></div></div>;
  }

  return (
    <div className="page">
      <div style={{ padding: 12, background: '#fff', marginBottom: 100 }}>
        <div style={{ padding: '8px 0 12px', borderBottom: '1px solid #eee', cursor: 'pointer' }} onClick={toggleAll}>
          <span style={{ marginRight: 8 }}>{items.every(i => checked[i.productId]) ? '&#x2611;' : '&#x2610;'}</span> 全选
        </div>
        {items.map(item => (
          <div key={item.productId} style={{ display: 'flex', gap: 10, padding: '12px 0', borderBottom: '1px solid #f5f5f5', alignItems: 'center' }}>
            <span style={{ cursor: 'pointer', fontSize: 20 }} onClick={() => toggleCheck(item.productId)}>
              {checked[item.productId] ? '&#x2611;' : '&#x2610;'}
            </span>
            {item.image ? <img src={item.image} alt={item.name} style={{ width: 80, height: 80, borderRadius: 8, objectFit: 'cover' }} /> : <div style={{ width: 80, height: 80, borderRadius: 8, background: '#f0f0f0' }} />}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, marginBottom: 6, lineHeight: 1.4 }}>{item.name}</div>
              <div className="flex-between">
                <span style={{ color: '#ff4d4f', fontWeight: 600 }}>&#165;{(item.price / 100).toFixed(2)}</span>
                <div className="flex-center" style={{ gap: 6 }}>
                  <button onClick={() => handleQuantity(item.productId, item.quantity - 1)} style={{ width: 28, height: 28, border: '1px solid #ddd', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 16 }}>-</button>
                  <span style={{ minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
                  <button onClick={() => handleQuantity(item.productId, item.quantity + 1)} style={{ width: 28, height: 28, border: '1px solid #ddd', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 16 }}>+</button>
                </div>
              </div>
            </div>
            <button onClick={() => handleRemove(item.productId)} style={{ background: 'none', border: 'none', color: '#ccc', fontSize: 18, cursor: 'pointer' }}>&times;</button>
          </div>
        ))}
      </div>

      <div style={{ position: 'fixed', bottom: 60, left: 0, right: 0, background: '#fff', padding: '12px 16px', borderTop: '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <span style={{ fontSize: 12, color: '#999' }}>合计: </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#ff4d4f' }}>&#165;{(totalAmount / 100).toFixed(2)}</span>
        </div>
        <button className="btn btn-primary" onClick={handleCheckout} disabled={checkedItems.length === 0}>
          去结算 ({checkedItems.length})
        </button>
      </div>
    </div>
  );
}
