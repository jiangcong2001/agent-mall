import React from 'react';
import ProductList from '../../components/ProductList';
import './theme.css';

const STYLE = { '--primary': '#000', '--bg': '#f7f7f7', '--tab-active': '#000', '--price': '#ff4d00' };

export default function DewuTemplate({ categories, products, onCategoryChange, onProductClick, loading }) {
  return (
    <div style={{ background: '#f7f7f7', minHeight: '100vh' }}>
      <div style={{ background: '#fff', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
        <div className="flex-between" style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: 2 }}>得物</span>
        </div>
        <div style={{ background: '#f5f5f5', borderRadius: 4, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ color: '#999' }}>&#x1f50d;</span>
          <input placeholder="搜索潮品" style={{ border: 'none', outline: 'none', flex: 1, fontSize: 14, background: 'transparent' }} />
        </div>
      </div>
      <div style={{ padding: 12 }}>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 12 }}>
          {categories.map(cat => (
            <button key={cat._id} onClick={() => onCategoryChange(cat._id)}
              style={{ padding: '6px 14px', borderRadius: 2, border: '1px solid #ddd', background: '#fff', color: '#333', fontSize: 13, whiteSpace: 'nowrap', cursor: 'pointer' }}>
              {cat.name}
            </button>
          ))}
        </div>
        <ProductList products={products} onProductClick={onProductClick} loading={loading} style={STYLE} />
      </div>
    </div>
  );
}
