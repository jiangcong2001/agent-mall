import { lazy } from 'react';

const templateRegistry = {
  pinduoduo: {
    name: '拼多多',
    component: lazy(() => import('./pinduoduo/PinduoduoTemplate')),
  },
  jd: {
    name: '京东',
    component: lazy(() => import('./jd/JDTemplate')),
  },
  meituan: {
    name: '美团',
    component: lazy(() => import('./meituan/MeituanTemplate')),
  },
  douyin: {
    name: '抖音',
    component: lazy(() => import('./douyin/DouyinTemplate')),
  },
  dewu: {
    name: '得物',
    component: lazy(() => import('./dewu/DewuTemplate')),
  },
};

export default templateRegistry;
