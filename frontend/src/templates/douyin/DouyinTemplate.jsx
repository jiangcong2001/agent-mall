import React from 'react';
import ProductList from '../../components/ProductList';
import './theme.css';

const STYLE = { '--primary': '#111', '--bg': '#000', '--tab-active': '#fe2c55', '--price': '#fe2c55' };

export default function DouyinTemplate({ categories, products, onCategoryChange, onProductClick, loading }) {
  return (
    <div style={{ background: '#000', minHeight: '100vh', color: '#fff' }}>
      <div style={{ padding: '12px 16px 8px', borderBottom: '1px solid #222' }}>
        <div className="flex-between" style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 18, fontWeight: 700 }}>抖音商城</span>
        </div>
        <div style={{ background: '#1a1a1a', borderRadius: 20, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6, border: '1px solid #333' }}>
          <span>&#x1f50d;</span>
          <input placeholder="搜索好物" style={{ border: 'none', outline: 'none', flex: 1, fontSize: 14, background: 'transparent', color: '#fff' }} />
        </div>
      </div>
      <div style={{ padding: 12 }}>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 12 }}>
          {categories.map(cat => (
            <button key={cat._id} onClick={() => onCategoryChange(cat._id)}
              style={{ padding: '6px 14px', borderRadius: 2, border: 'none', background: '#1a1a1a', color: '#ccc', fontSize: 13, whiteSpace: 'nowrap', cursor: 'pointer' }}>
              {cat.name}
            </button>
          ))}
        </div>
        <ProductList products={products} onProductClick={onProductClick} loading={loading} style={STYLE} />
      </div>
    </div>
  );
}
