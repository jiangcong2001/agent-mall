import React from 'react';
import ProductList from '../../components/ProductList';
import './theme.css';

const STYLE = { '--primary': '#ffd100', '--bg': '#fff', '--tab-active': '#ffd100', '--tab-text': '#333', '--price': '#ff6b35' };

export default function MeituanTemplate({ categories, products, onCategoryChange, onProductClick, loading }) {
  return (
    <div style={{ background: '#f8f8f8', minHeight: '100vh' }}>
      <div style={{ background: 'linear-gradient(135deg, #ffd100, #ffba00)', padding: '12px 16px 20px', color: '#333' }}>
        <div className="flex-between" style={{ marginBottom: 12 }}>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#333' }}>美团</span>
        </div>
        <div style={{ background: '#fff', borderRadius: 20, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <span style={{ color: '#999' }}>&#x1f50d;</span>
          <input placeholder="搜索美食商品" style={{ border: 'none', outline: 'none', flex: 1, fontSize: 14 }} />
        </div>
      </div>
      <div style={{ padding: 12 }}>
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', marginBottom: 12 }}>
          {categories.map(cat => (
            <div key={cat._id} onClick={() => onCategoryChange(cat._id)}
              style={{ textAlign: 'center', cursor: 'pointer', minWidth: 56 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: '#fff3cd', margin: '0 auto 4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{cat.icon || '&#x1f374;'}</div>
              <span style={{ fontSize: 11, color: '#666' }}>{cat.name}</span>
            </div>
          ))}
        </div>
        <ProductList products={products} onProductClick={onProductClick} loading={loading} style={STYLE} />
      </div>
    </div>
  );
}
