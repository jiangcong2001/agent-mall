# 技术设计文档 - 十一合一代付商城系统

定义名: cloud-miniprogram-agent-mall
更新日期: 2026-06-20

## 描述

十一合一代付商城系统基于 Node.js (Express) + React.js 构建，集成 11 套高仿主流电商平台前端模板。系统支持微信 H5、QQ H5、浏览器多端访问，提供 5 种支付渠道（微信支付、支付宝、易支付、码支付、个人收款码），实现完整下单->代付->发货->收货->还款交易闭环。内置推广二维码生成、订单分享卡片、自动化脚本等运营工具。

## 架构

```mermaid
graph TD
    subgraph 前端 "React.js 前端 (SPA)"
        T["模板引擎<br/>11套模板动态切换"]
        F1["商城模块<br/>商品/购物车/订单"]
        F2["代付模块<br/>代付中心/记录"]
        F3["管理后台<br/>商品/订单/用户/配置"]
        F4["推广模块<br/>二维码/分享"]
    end

    subgraph 网关 "Nginx 反向代理"
        N["Nginx<br/>静态资源 + API 代理"]
    end

    subgraph 后端 "Node.js 后端 (Express)"
        API["REST API 层<br/>路由 + 中间件"]
        AUTH["认证模块<br/>JWT + 微信OAuth"]
        BIZ["业务模块<br/>商品/订单/代付/还款"]
        ADMIN["管理模块<br/>后台管理 API"]
        PROMO["推广模块<br/>二维码生成"]
    end

    subgraph 支付 "支付网关层"
        PAY["支付适配器<br/>统一支付接口"]
        WX["微信支付<br/>JSAPI/H5"]
        ALI["支付宝<br/>网站支付/当面付"]
        EP["易支付"]
        MP["码支付"]
        QR["个人收款码<br/>凭证审核"]
    end

    subgraph 数据 "数据层"
        DB["MongoDB<br/>业务数据"]
        REDIS["Redis<br/>Session/缓存"]
        OSS["文件存储<br/>图片/静态资源"]
    end

    subgraph 运维 "自动化脚本"
        CRON["定时任务<br/>过期检测/支付同步/自动收货"]
    end

    T --> F1
    T --> F2
    F1 --> N
    F2 --> N
    F3 --> N
    F4 --> N
    N --> API
    API --> AUTH
    API --> BIZ
    API --> ADMIN
    API --> PROMO
    BIZ --> PAY
    ADMIN --> PAY
    PAY --> WX
    PAY --> ALI
    PAY --> EP
    PAY --> MP
    PAY --> QR
    API --> DB
    API --> REDIS
    CRON --> DB
    CRON --> PAY
```

### 架构说明

- **React.js 前端**: 单页应用 (SPA)，通过模板引擎加载 11 套预设 UI 模板；使用 React Router 管理路由；Axios 调用后端 REST API
- **Nginx**: 反向代理，前端静态资源服务 + `/api` 代理到 Node.js 后端
- **Node.js 后端 (Express)**: RESTful API，JWT 认证，按模块组织路由和控制器
- **支付适配器层**: 策略模式统一封装 5 种支付渠道，对外暴露统一接口
- **MongoDB**: 主数据库，使用 Mongoose ODM
- **Redis**: Session 管理和热点数据缓存
- **自动化脚本**: Node.js 脚本通过 node-cron 执行定时任务

## 目录结构

```
project/
├── frontend/                  # React.js 前端
│   ├── public/
│   │   └── templates/         # 11 套模板静态资源
│   ├── src/
│   │   ├── templates/         # 模板配置与组件
│   │   │   ├── meituan/
│   │   │   ├── xiecheng/
│   │   │   ├── didi/
│   │   │   ├── jd/
│   │   │   ├── pinduoduo/
│   │   │   ├── eleme/
│   │   │   ├── maoyan/
│   │   │   ├── feizhu/
│   │   │   ├── dewu/
│   │   │   ├── taobao/
│   │   │   ├── douyin/
│   │   │   └── registry.js    # 模板注册表
│   │   ├── pages/             # 业务页面
│   │   ├── components/        # 通用组件
│   │   ├── services/          # API 请求封装
│   │   ├── utils/             # 工具函数
│   │   ├── store/             # 状态管理 (Redux/Zustand)
│   │   └── App.jsx
│   └── package.json
├── backend/                   # Node.js 后端
│   ├── src/
│   │   ├── routes/            # 路由定义
│   │   ├── controllers/       # 控制器
│   │   ├── models/            # Mongoose 数据模型
│   │   ├── services/          # 业务逻辑
│   │   ├── middleware/        # 中间件（认证/权限/日志）
│   │   ├── adapters/          # 支付适配器
│   │   │   ├── wechat.js
│   │   │   ├── alipay.js
│   │   │   ├── yipay.js
│   │   │   ├── mapay.js
│   │   │   └── qrcode-pay.js
│   │   ├── utils/             # 工具函数
│   │   ├── config/            # 配置文件
│   │   └── app.js             # Express 入口
│   └── package.json
├── scripts/                   # 自动化脚本
│   ├── cron.js                # 定时任务调度
│   ├── order-expire.js        # 订单过期处理
│   └── pay-sync.js            # 支付状态同步
├── nginx.conf                 # Nginx 配置
└── docker-compose.yml         # 容器编排
```

## 组件与接口

### 前端页面路由

| 路径 | 组件 | 说明 | 权限 |
|------|------|------|------|
| / | HomePage | 商城首页（含分类+商品） | 公开 |
| /product/:id | ProductDetail | 商品详情 | 公开 |
| /cart | CartPage | 购物车 | 用户/代付方 |
| /order/confirm | OrderConfirm | 下单确认 | 用户/代付方 |
| /orders | OrderList | 我的订单 | 用户/代付方 |
| /order/:id | OrderDetail | 订单详情 | 所有 |
| /agent | AgentCenter | 代付中心 | 代付方 |
| /agent/records | AgentRecords | 代付记录 | 代付方 |
| /user | UserCenter | 个人中心 | 用户/代付方 |
| /admin | AdminDashboard | 数据看板 | 管理员 |
| /admin/products | AdminProducts | 商品管理 | 管理员 |
| /admin/categories | AdminCategories | 分类管理 | 管理员 |
| /admin/orders | AdminOrders | 订单管理 | 管理员 |
| /admin/users | AdminUsers | 用户管理 | 管理员 |
| /admin/settings | AdminSettings | 系统配置 | 管理员 |
| /admin/promo | AdminPromo | 推广二维码 | 管理员 |
| /promo/:code | PromoLanding | 推广落地页 | 公开 |

### 后端 REST API

#### 认证模块 (prefix: /api/auth)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | /auth/login/wechat | 微信授权登录 | 公开 |
| POST | /auth/login/phone | 手机号验证码登录 | 公开 |
| POST | /auth/send-sms | 发送验证码 | 公开 |
| GET | /auth/me | 获取当前用户信息 | 登录 |

#### 商品模块 (prefix: /api/products)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /products | 商品列表（分页/筛选/搜索） | 公开 |
| GET | /products/:id | 商品详情 | 公开 |
| GET | /categories | 分类列表 | 公开 |

#### 购物车模块 (prefix: /api/cart)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /cart | 获取购物车 | 登录 |
| POST | /cart | 添加商品到购物车 | 登录 |
| PUT | /cart/:productId | 更新商品数量 | 登录 |
| DELETE | /cart/:productId | 移除购物车商品 | 登录 |

#### 订单模块 (prefix: /api/orders)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | /orders | 创建订单 | 登录 |
| GET | /orders | 我的订单列表 | 登录 |
| GET | /orders/:id | 订单详情 | 登录 |
| PUT | /orders/:id/cancel | 取消订单 | 登录 |
| PUT | /orders/:id/confirm | 确认收货 | 登录 |
| GET | /orders/:id/share | 获取分享卡片信息 | 登录 |

#### 代付模块 (prefix: /api/agent)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /agent/pending-orders | 待代付订单列表 | 代付方 |
| POST | /agent/pay | 发起代付（选择渠道） | 代付方 |
| GET | /agent/records | 代付记录 | 代付方 |
| POST | /agent/pay/upload-voucher | 上传个人收款码凭证 | 代付方 |

#### 还款模块 (prefix: /api/repay)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | /repay | 发起还款（选择渠道） | 登录 |
| POST | /repay/upload-voucher | 上传个人收款码凭证 | 登录 |

#### 支付回调 (prefix: /api/pay/callback)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | /pay/callback/wechat | 微信支付回调 | 公开 |
| POST | /pay/callback/alipay | 支付宝回调 | 公开 |
| POST | /pay/callback/yipay | 易支付回调 | 公开 |
| POST | /pay/callback/mapay | 码支付回调 | 公开 |

#### 后台管理 - 商品 (prefix: /api/admin)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /admin/products | 商品列表 | 管理员 |
| POST | /admin/products | 新增商品 | 管理员 |
| PUT | /admin/products/:id | 编辑商品 | 管理员 |
| PATCH | /admin/products/:id/status | 上下架 | 管理员 |
| DELETE | /admin/products/:id | 删除商品 | 管理员 |

#### 后台管理 - 分类 (prefix: /api/admin)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /admin/categories | 分类列表 | 管理员 |
| POST | /admin/categories | 新增分类 | 管理员 |
| PUT | /admin/categories/:id | 编辑分类 | 管理员 |
| DELETE | /admin/categories/:id | 删除分类 | 管理员 |

#### 后台管理 - 订单 (prefix: /api/admin)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /admin/orders | 订单列表 | 管理员 |
| GET | /admin/orders/:id | 订单详情 | 管理员 |
| PUT | /admin/orders/:id/status | 修改订单状态 | 管理员 |
| PUT | /admin/orders/:id/ship | 填写物流发货 | 管理员 |
| PUT | /admin/orders/:id/review-voucher | 审核收款码凭证 | 管理员 |

#### 后台管理 - 用户 (prefix: /api/admin)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /admin/users | 用户列表 | 管理员 |
| PUT | /admin/users/:id | 修改用户角色/状态 | 管理员 |

#### 后台管理 - 看板与配置 (prefix: /api/admin)

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /admin/dashboard | 数据看板 | 管理员 |
| GET | /admin/promo-stats | 推广数据 | 管理员 |
| GET | /admin/settings | 获取系统配置 | 管理员 |
| PUT | /admin/settings | 更新系统配置 | 管理员 |
| POST | /admin/qrcode/generate | 生成推广二维码 | 管理员 |
| POST | /admin/upload | 上传图片/资源 | 管理员 |

## 数据模型

### users 集合

```
{
  _id: ObjectId,
  openid: String,            // 微信 OpenID (唯一索引, 索引)
  phone: String,             // 手机号 (唯一索引, 索引)
  nickName: String,
  avatarUrl: String,
  role: 'user' | 'agent' | 'admin',
  status: 'active' | 'disabled',
  promoCode: String,         // 推广码 (唯一索引, 索引)
  promoParentId: ObjectId,   // 上级推广者
  createdAt: Date,
  updatedAt: Date
}
```

### categories 集合

```
{
  _id: ObjectId,
  name: String,
  icon: String,
  sortOrder: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### products 集合

```
{
  _id: ObjectId,
  name: String,
  description: String,
  price: Number,              // 单位：分
  categoryId: ObjectId,       // 索引
  images: [String],           // 图片 URL 数组
  stock: Number,
  status: 'on' | 'off',
  isDeleted: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### cart 集合

```
{
  _id: ObjectId,
  userId: ObjectId,           // 唯一索引
  items: [{
    productId: ObjectId,
    name: String,
    price: Number,
    image: String,
    quantity: Number
  }],
  updatedAt: Date
}
```

### orders 集合

```
{
  _id: ObjectId,
  orderNo: String,            // 唯一索引
  userId: ObjectId,           // 索引
  items: [{
    productId: ObjectId,
    name: String,
    price: Number,
    image: String,
    quantity: Number,
    subtotal: Number
  }],
  totalAmount: Number,         // 单位：分
  status: 'pending' | 'paid' | 'shipped' | 'received' | 'completed' | 'cancelled' | 'expired',
  address: {
    name: String,
    phone: String,
    detail: String
  },
  agentId: ObjectId,           // 代付方 ID
  agentName: String,
  payChannel: String,          // 支付渠道: wechat/alipay/yipay/mapay/qrcode
  shipping: {
    company: String,           // 快递公司
    trackingNo: String         // 快递单号
  },
  version: Number,             // 乐观锁
  expireAt: Date,              // 订单过期时间
  paidAt: Date,
  shippedAt: Date,
  receivedAt: Date,
  repaidAt: Date,
  cancelledAt: Date,
  promoCode: String,           // 推广来源码
  createdAt: Date,
  updatedAt: Date
}
```

### payments 集合

```
{
  _id: ObjectId,
  orderId: ObjectId,
  orderNo: String,             // 索引
  amount: Number,
  payerId: ObjectId,
  payType: 'agent_pay' | 'user_repay',
  channel: String,             // wechat/alipay/yipay/mapay/qrcode
  status: 'pending' | 'success' | 'failed' | 'reviewing',
  transactionId: String,       // 第三方交易号 (唯一索引, 索引)
  prepayId: String,
  voucherImage: String,        // 个人收款码凭证图片
  voucherReviewStatus: String, // pending/approved/rejected
  reviewedBy: ObjectId,
  reviewedAt: Date,
  errorMsg: String,
  createdAt: Date
}
```

### settings 集合（系统配置，单文档）

```
{
  _id: ObjectId,
  activeTemplate: String,       // 当前激活模板 meituan/xiecheng/...
  templateTitle: String,        // 模板专属标题
  orderExpireMinutes: Number,   // 订单过期时间（分钟）
  paySuccessRedirectUrl: String,// 支付成功跳转 URL
  autoReceiveDays: Number,      // 自动确认收货天数
  shareCardTitle: String,       // 分享卡片标题
  shareCardIcon: String,        // 分享卡片图标 URL
  customTexts: {                // 自定义页面文字
    orderPageButton: String,
    orderStatusLabel: Object,
    tips: Object
  },
  qrcodePayImage: String,       // 个人收款码图片 URL
  updatedAt: Date
}
```

### promo_records 集合

```
{
  _id: ObjectId,
  promoCode: String,            // 推广码 (索引)
  visitorIp: String,
  userAgent: String,
  converted: Boolean,           // 是否转化下单
  orderId: ObjectId,
  createdAt: Date
}
```

## 核心流程

### 完整订单时序

```mermaid
sequenceDiagram
    participant U as 用户(浏览器)
    participant FE as React前端
    participant API as Node.js后端
    participant PAY as 支付网关
    participant DB as MongoDB
    participant A as 代付方
    participant ADMIN as 管理员

    U->>FE: 浏览商品/加入购物车
    FE->>API: POST /api/orders
    API->>DB: 校验库存并扣减
    API->>DB: 创建订单(status=pending, expireAt)
    API-->>FE: 返回订单

    A->>FE: 进入代付中心
    FE->>API: GET /api/agent/pending-orders
    API-->>FE: 返回待代付列表

    A->>FE: 选择订单+支付渠道
    FE->>API: POST /api/agent/pay
    API->>DB: 乐观锁检查
    API->>PAY: 调用对应渠道支付接口
    PAY-->>API: 返回支付参数/链接
    API-->>FE: 返回支付信息

    A->>PAY: 完成支付
    PAY->>API: 支付回调
    API->>DB: 订单 status=paid
    API->>DB: 支付记录 status=success

    ADMIN->>FE: 后台填写物流
    FE->>API: PUT /api/admin/orders/:id/ship
    API->>DB: 订单 status=shipped

    U->>FE: 查看订单/确认收货
    FE->>API: PUT /api/orders/:id/confirm
    API->>DB: 订单 status=received

    U->>FE: 确认还款
    FE->>API: POST /api/repay
    API->>PAY: 发起还款支付
    PAY->>API: 还款回调
    API->>DB: 订单 status=completed
```

### 支付适配器模式

```
PaymentAdapter (抽象)
├── pay(order): { payParams, payUrl }
├── verifyCallback(data): boolean
├── queryStatus(transactionId): status
└── getChannelName(): string

WechatPayAdapter    (微信支付 JSAPI/H5)
AlipayAdapter       (支付宝手机网站支付/当面付)
YipayAdapter        (易支付 API)
MapayAdapter        (码支付 API)
QRCodePayAdapter    (个人收款码 - 返回二维码图片 + 凭证上传入口)
```

## 十一套模板切换机制

### 模板注册表 (registry.js)

```javascript
const templateRegistry = {
  meituan: { name: '美团', component: lazy(() => import('./meituan/MeituanTemplate')), styles: './meituan/theme.css' },
  xiecheng: { name: '携程', component: lazy(() => import('./xiecheng/XiechengTemplate')), styles: './xiecheng/theme.css' },
  didi: { name: '滴滴出行', component: lazy(() => import('./didi/DidiTemplate')), styles: './didi/theme.css' },
  jd: { name: '京东', component: lazy(() => import('./jd/JDTemplate')), styles: './jd/theme.css' },
  pinduoduo: { name: '拼多多', component: lazy(() => import('./pinduoduo/PinduoduoTemplate')), styles: './pinduoduo/theme.css' },
  eleme: { name: '饿了么', component: lazy(() => import('./eleme/ElemeTemplate')), styles: './eleme/theme.css' },
  maoyan: { name: '猫眼电影', component: lazy(() => import('./maoyan/MaoyanTemplate')), styles: './maoyan/theme.css' },
  feizhu: { name: '飞猪', component: lazy(() => import('./feizhu/FeizhuTemplate')), styles: './feizhu/theme.css' },
  dewu: { name: '得物', component: lazy(() => import('./dewu/DewuTemplate')), styles: './dewu/theme.css' },
  taobao: { name: '淘宝', component: lazy(() => import('./taobao/TaobaoTemplate')), styles: './taobao/theme.css' },
  douyin: { name: '抖音', component: lazy(() => import('./douyin/DouyinTemplate')), styles: './douyin/theme.css' },
};
```

### 模板切换流程

1. 管理员在后台 `/admin/settings` 选择目标模板并保存
2. 后端更新 `settings.activeTemplate` 字段
3. 前端每次加载时通过 API 获取当前激活模板 ID
4. `App.jsx` 根据模板 ID 从 registry 动态加载对应模板组件和样式
5. 模板组件接收通用 props（products, orders, user 等数据），按模板风格渲染

## 正确性保证

### 并发控制
- 订单代付使用乐观锁（version 字段），防止重复代付
- 库存扣减使用 MongoDB 原子更新 `$inc: { stock: -quantity }`，条件 `stock >= quantity`

### 支付幂等
- 支付回调校验 `transactionId` 唯一性
- 仅 `pending` 状态记录可更新为成功

### 订单过期
- 下单时计算 `expireAt = now + orderExpireMinutes`
- 自动化脚本每分钟扫描 `status=pending AND expireAt < now` 的订单，自动取消并恢复库存

### 数据完整性
- 取消/过期订单恢复库存
- 删除分类前检查关联商品

## 错误处理

| 场景 | 处理策略 |
|------|---------|
| API 请求失败 | 前端展示 Toast 错误提示，关键操作提供重试 |
| 支付失败 | 支付记录标记 failed，订单状态不变，提示失败原因 |
| 支付回调异常 | 记录日志，自动化脚本定期补单 |
| 库存不足 | 下单前校验，返回具体商品信息 |
| 商品已下架 | 购物车结算时校验，自动移除 |
| 订单状态冲突 | 乐观锁冲突返回 409 Conflict |
| 权限不足 | 返回 403 Forbidden |
| 图片加载慢（iOS） | 使用 WebP 格式 + 懒加载 + CDN 加速 |
| 订单过期 | 自动化脚本处理，无需人工干预 |

## 自动化脚本

| 脚本 | 执行频率 | 功能 |
|------|---------|------|
| order-expire.js | 每分钟 | 扫描超时待代付订单，自动取消并恢复库存 |
| pay-sync.js | 每 5 分钟 | 查询易支付/码支付 pending 订单状态并同步 |
| auto-receive.js | 每天凌晨 | 自动确认超过 autoReceiveDays 天已发货的订单 |

使用 node-cron 调度：

```javascript
const cron = require('node-cron');

cron.schedule('* * * * *', () => require('./order-expire').run());
cron.schedule('*/5 * * * *', () => require('./pay-sync').run());
cron.schedule('0 2 * * *', () => require('./auto-receive').run());
```

## 部署架构

```mermaid
graph TD
    DNS["DNS 解析<br/>域名"] --> NGINX["Nginx<br/>:80/:443"]
    NGINX --> STATIC["静态文件<br/>React Build"]
    NGINX --> API["Node.js API<br/>:3001"]
    API --> MONGO["MongoDB<br/>:27017"]
    API --> REDIS["Redis<br/>:6379"]
    CRON["Cron Scripts<br/>定时任务"]
    CRON --> API
```

- Nginx 负责 SSL 终止、静态文件服务和 API 反向代理
- Node.js 通过 PM2 进程管理，支持多实例
- MongoDB 和 Redis 使用 Docker Compose 管理
- 自动化脚本随 Node.js 进程启动 `node-cron`

## 引用

[^1]: Express.js - [Node.js Web 框架](https://expressjs.com/)
[^2]: React Router - [React 路由](https://reactrouter.com/)
[^3]: 微信支付文档 - [JSAPI 支付](https://pay.weixin.qq.com/wiki/doc/apiv3/)
[^4]: 支付宝开放平台 - [手机网站支付](https://opendocs.alipay.com/open/203/105288/)
