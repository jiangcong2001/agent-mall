import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../../store/useStore';
import api from '../../services/api';

export default function UserCenter() {
  const user = useStore(s => s.user);
  const logout = useStore(s => s.logout);
  const navigate = useNavigate();
  const [promoQR, setPromoQR] = useState(null);

  const generatePromoQR = async () => {
    try {
      const res = await api.post('/admin/qrcode/generate');
      setPromoQR(res.data);
    } catch (err) {
      console.error('生成失败:', err);
    }
  };

  const ROLES = { user: '普通用户', agent: '代付方', admin: '管理员' };

  return (
    <div className="page" style={{ background: '#f5f5f5' }}>
      <div style={{ background: 'linear-gradient(135deg, #ff6b35, #f7931e)', padding: '30px 16px', color: '#fff', textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,0.3)', margin: '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
          {user?.nickName?.[0] || 'U'}
        </div>
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>{user?.nickName || user?.phone || '用户'}</div>
        <span style={{ background: 'rgba(255,255,255,0.3)', padding: '2px 12px', borderRadius: 10, fontSize: 12 }}>{ROLES[user?.role] || '普通用户'}</span>
      </div>

      <div style={{ padding: 12 }}>
        <div className="card" onClick={() => navigate('/orders')} style={{ cursor: 'pointer' }}>
          <div className="flex-between"><span>&#x1f4cb; 我的订单</span><span className="text-muted">&gt;</span></div>
        </div>

        {user?.role === 'agent' && (
          <div className="card" onClick={() => navigate('/agent')} style={{ cursor: 'pointer' }}>
            <div className="flex-between"><span>&#x1f4b3; 代付中心</span><span className="text-muted">&gt;</span></div>
          </div>
        )}

        {user?.role === 'admin' && (
          <div className="card" onClick={() => navigate('/admin')} style={{ cursor: 'pointer' }}>
            <div className="flex-between"><span>&#x2699; 管理后台</span><span className="text-muted">&gt;</span></div>
          </div>
        )}

        {user?.role === 'agent' && (
          <div className="card" onClick={generatePromoQR} style={{ cursor: 'pointer' }}>
            <div className="flex-between"><span>&#x1f4f1; 我的推广码</span><span className="text-muted">&gt;</span></div>
            {promoQR && (
              <div style={{ marginTop: 10, textAlign: 'center' }}>
                <img src={promoQR.qrcodeImage} alt="推广码" style={{ width: 160, margin: '0 auto' }} />
                <div className="text-sm text-muted mt-8">推广码: {promoQR.promoCode}</div>
              </div>
            )}
          </div>
        )}

        <button className="btn btn-danger" style={{ width: '100%', marginTop: 20 }} onClick={() => { logout(); navigate('/'); }}>
          退出登录
        </button>
      </div>
    </div>
  );
}
