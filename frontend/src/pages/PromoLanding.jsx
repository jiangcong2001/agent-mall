import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

export default function PromoLanding() {
  const { code } = useParams();

  useEffect(() => {
    fetch(`/promo/${code}`);
    setTimeout(() => { window.location.href = `/?promoCode=${code}`; }, 500);
  }, [code]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#fff', flexDirection: 'column' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>&#x1f680;</div>
      <p style={{ color: '#999' }}>正在跳转...</p>
    </div>
  );
}
