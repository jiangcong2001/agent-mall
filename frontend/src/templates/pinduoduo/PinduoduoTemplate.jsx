import React from 'react';
import ProductList from '../../components/ProductList';
import './theme.css';

const STYLE = { '--primary': '#e02e24', '--bg': '#f2f2f2', '--card-bg': '#fff', '--tab-active': '#e02e24', '--tab-bg': '#fff', '--text': '#333', '--text-secondary': '#999', '--price': '#e02e24', '--badge': '#fff3e0', '--badge-text': '#e65100' };

export default function PinduoduoTemplate({ categories, products, onCategoryChange, onProductClick, loading }) {
  return (
    <div style={{ background: '#f2f2f2', minHeight: '100vh' }}>
      <div style={{ background: 'linear-gradient(135deg, #e02e24, #c12720)', padding: '12px 16px 20px', color: '#fff' }}>
        <div className="flex-between" style={{ marginBottom: 12 }}>
          <span style={{ fontSize: 20, fontWeight: 700 }}>拼好货</span>
          <span style={{ fontSize: 12 }}></span>
        </div>
        <div style={{ background: '#fff', borderRadius: 20, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ color: '#999', fontSize: 14 }}>&#x1f50d;</span>
          <input placeholder="搜索商品" style={{ border: 'none', outline: 'none', flex: 1, fontSize: 14, color: '#333' }} />
        </div>
      </div>
      <div style={{ padding: 12 }}>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 12 }}>
          {categories.map(cat => (
            <button key={cat._id} onClick={() => onCategoryChange(cat._id)}
              style={{ padding: '6px 14px', borderRadius: 16, border: 'none', background: '#fff', color: '#666', fontSize: 13, whiteSpace: 'nowrap', cursor: 'pointer' }}>
              {cat.name}
            </button>
          ))}
        </div>
        <ProductList products={products} onProductClick={onProductClick} loading={loading} style={STYLE} />
      </div>
    </div>
  );
}
