import React from 'react';
import { Link } from 'react-router-dom';

export default function ProductList({ products, onProductClick, loading, style = {} }) {
  if (loading) return <div className="loading">加载中...</div>;
  if (!products || !products.length) return <div className="empty"><div className="empty-icon">&#x1f6cd;</div><p>暂无商品</p></div>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
      {products.map(p => (
        <Link key={p._id} to={`/product/${p._id}`} style={{ background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          {p.images[0] ? (
            <img src={p.images[0]} alt={p.name} loading="lazy" style={{ width: '100%', height: 160, objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: 160, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: 32 }}>&#x1f4e6;</div>
          )}
          <div style={{ padding: 10 }}>
            <div style={{ fontSize: 13, lineHeight: 1.4, marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', color: '#333' }}>{p.name}</div>
            <div className="flex-between">
              <span style={{ color: style['--price'] || '#ff4d4f', fontWeight: 700, fontSize: 16 }}>&#165;{(p.price / 100).toFixed(2)}</span>
              <span style={{ fontSize: 11, color: '#999' }}>{p.stock > 0 ? `库存${p.stock}` : '已售罄'}</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
