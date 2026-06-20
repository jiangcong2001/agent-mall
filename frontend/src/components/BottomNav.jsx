import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import useStore from '../store/useStore';

export default function BottomNav() {
  const location = useLocation();
  const user = useStore(s => s.user);
  const cartCount = useStore(s => s.cartCount);

  const tabs = [
    { path: '/', label: '首页', icon: '&#x1f3e0;' },
    { path: '/cart', label: '购物车', icon: '&#x1f6d2;', badge: cartCount },
    ...(user?.role === 'agent' ? [{ path: '/agent', label: '代付', icon: '&#x1f4b3;' }] : []),
    { path: '/orders', label: '订单', icon: '&#x1f4cb;' },
    { path: '/user', label: '我的', icon: '&#x1f464;' },
  ];

  return (
    <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1px solid #eee', display: 'flex', zIndex: 100, paddingBottom: 'env(safe-area-inset-bottom)' }}>
      {tabs.map(tab => {
        const isActive = location.pathname === tab.path || (tab.path !== '/' && location.pathname.startsWith(tab.path));
        return (
          <Link key={tab.path} to={tab.path} style={{ flex: 1, textAlign: 'center', padding: '8px 0 4px', color: isActive ? '#ff6b35' : '#999', fontSize: 10, position: 'relative' }}>
            <div style={{ fontSize: 22, marginBottom: 2 }} dangerouslySetInnerHTML={{ __html: tab.icon }} />
            <div>{tab.label}</div>
            {tab.badge > 0 && (
              <span style={{ position: 'absolute', top: 4, right: 'calc(50% - 18px)', background: '#ff4d4f', color: '#fff', borderRadius: 10, padding: '0 5px', fontSize: 10, minWidth: 16, height: 16, lineHeight: '16px' }}>{tab.badge}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
