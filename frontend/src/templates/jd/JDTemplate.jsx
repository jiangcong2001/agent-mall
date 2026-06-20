import React from 'react';
import ProductList from '../../components/ProductList';
import './theme.css';

const STYLE = { '--primary': '#c91623', '--bg': '#f4f4f4', '--tab-active': '#c91623', '--price': '#c91623' };

export default function JDTemplate({ categories, products, onCategoryChange, onProductClick, loading }) {
  return (
    <div style={{ background: '#fff', minHeight: '100vh' }}>
      <div style={{ background: 'linear-gradient(180deg, #c91623 0%, #e01a2b 100%)', padding: '12px 16px 20px', color: '#fff' }}>
        <div className="flex-between" style={{ marginBottom: 12 }}>
          <span style={{ fontSize: 20, fontWeight: 700 }}>JD</span>
        </div>
        <div style={{ background: '#fff', borderRadius: 20, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ color: '#999' }}>&#x1f50d;</span>
          <input placeholder="搜索京东商品" style={{ border: 'none', outline: 'none', flex: 1, fontSize: 14 }} />
        </div>
      </div>
      <div style={{ padding: 12 }}>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 12 }}>
          {categories.map(cat => (
            <button key={cat._id} onClick={() => onCategoryChange(cat._id)}
              style={{ padding: '6px 14px', borderRadius: 4, border: '1px solid #ddd', background: '#fff', color: '#333', fontSize: 13, whiteSpace: 'nowrap', cursor: 'pointer' }}>
              {cat.name}
            </button>
          ))}
        </div>
        <ProductList products={products} onProductClick={onProductClick} loading={loading} style={STYLE} />
      </div>
    </div>
  );
}
