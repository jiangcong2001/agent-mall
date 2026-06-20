# 技术设计文档 - 云开发小程序代付商城系统

定义名: cloud-miniprogram-agent-mall
更新日期: 2026-06-20

## 描述

基于微信云开发平台构建的小程序代付商城系统。系统采用微信小程序原生框架 + 云开发后端架构，实现用户商品浏览、下单、代付方代付、用户还款的完整交易闭环，集成微信支付完成资金流转。

## 架构

```mermaid
graph TD
    subgraph 小程序前端
        A["商城模块<br/>商品浏览/搜索/分类"]
        B["购物车模块<br/>购物车管理"]
        C["订单模块<br/>下单/查看/取消"]
        D["代付模块<br/>代付中心/记录"]
        E["用户模块<br/>登录/我的/还款"]
        F["管理后台<br/>商品/订单/用户管理"]
    end

    subgraph 微信云开发
        G["云函数层<br/>Cloud Functions<br/>(Node.js)"]
        H["云数据库<br/>Cloud DB<br/>(MongoDB)"]
        I["云存储<br/>Cloud Storage<br/>(CDN)"]
    end

    subgraph 微信生态
        J["微信支付 API<br/>JSAPI 支付"]
        K["微信登录<br/>wx.login + getUserInfo"]
    end

    A --> G
    B --> G
    C --> G
    D --> G
    E --> G
    F --> G
    G --> H
    G --> I
    G --> J
    E --> K
```

### 架构说明

- **小程序前端**: 采用微信小程序原生框架，按业务模块组织页面，通过 `wx.cloud.callFunction()` 与后端通信
- **云函数层**: Node.js 运行时，每个云函数负责单一职责的业务逻辑，直接操作云数据库和调用微信支付 API
- **云数据库**: MongoDB 文档数据库，通过集合组织数据，利用数据库权限控制保障数据安全
- **云存储**: 存储商品图片等静态资源，通过云文件 ID 在小程序中直接加载
- **微信支付**: 代付和还款均通过微信支付 JSAPI 完成，云函数统一下单，客户端唤起支付

## 组件与接口

### 小程序页面路由

| 页面路径 | 名称 | 可见角色 |
|---------|------|---------|
| pages/index/index | 商城首页（分类+商品） | 所有 |
| pages/product/detail | 商品详情 | 所有 |
| pages/cart/index | 购物车 | 用户/代付方 |
| pages/order/confirm | 下单确认 | 用户/代付方 |
| pages/order/list | 我的订单 | 用户/代付方 |
| pages/order/detail | 订单详情 | 所有 |
| pages/agent/index | 代付中心 | 代付方 |
| pages/agent/records | 代付记录 | 代付方 |
| pages/user/index | 个人中心 | 用户/代付方 |
| pages/admin/dashboard | 数据看板 | 管理员 |
| pages/admin/products | 商品管理 | 管理员 |
| pages/admin/categories | 分类管理 | 管理员 |
| pages/admin/orders | 订单管理 | 管理员 |
| pages/admin/users | 用户管理 | 管理员 |

### 云函数接口

#### 用户模块

| 云函数名 | 说明 | 输入 | 输出 |
|---------|------|------|------|
| login | 用户登录/注册 | - | { user, token } |
| getUserInfo | 获取当前用户信息 | - | { user } |

#### 商品模块

| 云函数名 | 说明 | 输入 | 输出 |
|---------|------|------|------|
| getCategories | 获取分类列表 | - | { categories[] } |
| getProducts | 获取商品列表 | { categoryId?, keyword?, page, pageSize } | { products[], total } |
| getProductDetail | 获取商品详情 | { productId } | { product } |

#### 购物车模块

| 云函数名 | 说明 | 输入 | 输出 |
|---------|------|------|------|
| getCart | 获取购物车 | - | { items[] } |
| addToCart | 添加到购物车 | { productId, quantity } | { cart } |
| updateCartItem | 更新购物车数量 | { productId, quantity } | { cart } |
| removeFromCart | 移除购物车商品 | { productId } | { cart } |

#### 订单模块（用户侧）

| 云函数名 | 说明 | 输入 | 输出 |
|---------|------|------|------|
| createOrder | 创建订单 | { items: [{productId, quantity}] } | { order } |
| getMyOrders | 获取我的订单 | { status?, page, pageSize } | { orders[], total } |
| getOrderDetail | 获取订单详情 | { orderId } | { order } |
| cancelOrder | 取消订单 | { orderId } | { order } |

#### 代付模块

| 云函数名 | 说明 | 输入 | 输出 |
|---------|------|------|------|
| getPendingOrders | 获取待代付订单 | { page, pageSize } | { orders[], total } |
| agentPay | 代付方发起代付 | { orderId } | { payParams } |
| getAgentPayRecords | 获取代付记录 | { repaidStatus?, page, pageSize } | { orders[], total } |

#### 还款模块

| 云函数名 | 说明 | 输入 | 输出 |
|---------|------|------|------|
| userRepay | 用户发起还款 | { orderId } | { payParams } |

#### 支付回调

| 云函数名 | 说明 | 输入 | 输出 |
|---------|------|------|------|
| paymentCallback | 微信支付结果回调 | 微信回调 XML/JSON | { return_code } |

#### 管理后台模块

| 云函数名 | 说明 | 输入 | 输出 |
|---------|------|------|------|
| adminGetProducts | 获取所有商品 | { keyword?, page, pageSize } | { products[], total } |
| adminSaveProduct | 新增/编辑商品 | { productId?, name, desc, price, categoryId, images[], stock } | { product } |
| adminUpdateProductStatus | 上下架商品 | { productId, status } | { product } |
| adminDeleteProduct | 删除商品 | { productId } | { success } |
| adminGetCategories | 获取分类列表 | - | { categories[] } |
| adminSaveCategory | 新增/编辑分类 | { categoryId?, name, sortOrder } | { category } |
| adminDeleteCategory | 删除分类 | { categoryId } | { success } |
| adminGetOrders | 获取所有订单 | { status?, startDate?, endDate?, page, pageSize } | { orders[], total } |
| adminUpdateOrderStatus | 手动修改订单状态 | { orderId, status } | { order } |
| adminGetUsers | 获取用户列表 | { role?, page, pageSize } | { users[], total } |
| adminUpdateUser | 修改用户信息 | { openid, role?, status? } | { user } |
| adminGetDashboard | 获取数据看板 | - | { metrics } |
| adminGetPaymentLogs | 获取支付记录 | { page, pageSize } | { logs[], total } |

## 数据模型

### users（用户集合）

```
{
  _id: ObjectId,
  _openid: string,          // 微信 OpenID，唯一索引
  nickName: string,         // 微信昵称
  avatarUrl: string,        // 微信头像
  role: 'user' | 'agent' | 'admin',
  status: 'active' | 'disabled',
  createdAt: Date,
  updatedAt: Date
}
```

### categories（分类集合）

```
{
  _id: ObjectId,
  name: string,
  icon: string,             // 云存储 File ID
  sortOrder: number,         // 排序序号
  createdAt: Date,
  updatedAt: Date
}
```

### products（商品集合）

```
{
  _id: ObjectId,
  name: string,
  description: string,
  price: number,             // 价格，单位：分
  categoryId: string,        // 分类 ID
  images: string[],          // 云存储 File ID 数组
  stock: number,             // 库存数量
  status: 'on' | 'off',     // 上架/下架
  isDeleted: boolean,        // 软删除标记
  createdAt: Date,
  updatedAt: Date
}
```

### cart（购物车集合）

```
{
  _id: ObjectId,
  _openid: string,           // 用户 OpenID，唯一索引
  items: [
    {
      productId: string,
      name: string,
      price: number,
      image: string,
      quantity: number
    }
  ],
  updatedAt: Date
}
```

### orders（订单集合）

```
{
  _id: ObjectId,
  orderNo: string,           // 订单编号，唯一索引
  _openid: string,           // 下单用户 OpenID
  items: [
    {
      productId: string,
      name: string,
      price: number,
      image: string,
      quantity: number,
      subtotal: number
    }
  ],
  totalAmount: number,        // 合计金额，单位：分
  status: 'pending' | 'paid' | 'completed' | 'cancelled',
  agentId: string?,           // 代付方 OpenID
  agentName: string?,         // 代付方昵称
  version: number,            // 乐观锁版本号
  paidAt: Date?,
  repaidAt: Date?,
  cancelledAt: Date?,
  createdAt: Date,
  updatedAt: Date
}
```

### payments（支付记录集合）

```
{
  _id: ObjectId,
  orderId: string,           // 关联订单 ID
  orderNo: string,           // 订单编号
  amount: number,            // 支付金额，单位：分
  payerOpenid: string,       // 支付方 OpenID
  payType: 'agent_pay' | 'user_repay',
  status: 'pending' | 'success' | 'failed',
  prepayId: string?,         // 微信预支付 ID
  transactionId: string?,    // 微信交易单号
  errorMsg: string?,
  createdAt: Date
}
```

### 数据库安全规则

| 集合 | 读权限 | 写权限 |
|------|--------|--------|
| users | 仅创建者可读 | 仅创建者可写 |
| categories | 所有用户可读 | 仅管理员可写（通过云函数） |
| products | 所有用户可读 | 仅管理员可写（通过云函数） |
| cart | 仅创建者可读写 | 仅创建者可读写 |
| orders | 仅创建者可读 | 仅创建者可写 |
| payments | 仅创建者可读 | 仅创建者可写 |

所有管理后台的数据访问均通过云函数完成，云函数内部校验管理员权限后操作数据库。

## 核心流程

### 下单与代付时序

```mermaid
sequenceDiagram
    participant U as 用户小程序
    participant CF as 云函数
    participant DB as 云数据库
    participant A as 代付方小程序
    participant WX as 微信支付

    U->>CF: createOrder(items)
    CF->>DB: 校验库存并扣减
    CF->>DB: 创建订单(status=pending)
    CF-->>U: 返回订单

    A->>CF: getPendingOrders()
    CF->>DB: 查询 pending 订单
    CF-->>A: 返回待代付订单列表

    A->>CF: agentPay(orderId)
    CF->>DB: 乐观锁检查 order.version
    CF->>WX: 统一下单
    WX-->>CF: 返回 prepay_id
    CF->>DB: 创建 payment 记录
    CF-->>A: 返回支付参数

    A->>WX: 唤起微信支付
    WX-->>WX: 支付完成
    WX->>CF: paymentCallback(支付结果)
    CF->>DB: 更新 order(status=paid, agentId)
    CF->>DB: 更新 payment(status=success)
    CF-->>WX: 返回成功

    U->>CF: userRepay(orderId)
    CF->>WX: 统一下单
    CF-->>U: 返回支付参数
    U->>WX: 唤起微信支付
    WX->>CF: paymentCallback
    CF->>DB: 更新 order(status=completed)
    CF-->>WX: 返回成功
```

## 正确性保证

### 并发控制

- **订单代付**: 使用乐观锁（version 字段），代付方执行 `agentPay` 时检查 `order.version` 与当前值是否一致，确保同一订单不会被重复代付
- **库存扣减**: `createOrder` 云函数使用原子操作 `_.inc(-quantity)` 扣减库存，并在库存不足时回滚

### 支付幂等

- `paymentCallback` 云函数检查 `payment.status` 是否为 `pending`，仅当处于待处理状态时更新为 `success`，防止重复回调导致数据错误
- 支付记录使用 `transactionId` 做唯一约束，避免重复处理同一笔支付

### 数据完整性

- 取消订单时，原子操作 `products.stock += order.items[].quantity` 恢复库存
- 删除分类时，检查 `products.categoryId` 是否为待删除分类，有关联商品时拒绝删除

## 错误处理

| 场景 | 处理策略 |
|------|---------|
| 云函数调用超时 | 小程序展示"网络异常，请稍后重试"，提供手动重试 |
| 微信支付失败 | 支付状态保持 pending，订单状态不变，提示用户/代付方支付失败原因 |
| 支付回调异常 | 记录异常日志，支付记录标记 failed，定期通过微信支付查询接口补单 |
| 库存不足 | 下单前校验，不足时返回具体商品名称和库存数量提示 |
| 商品已下架 | 购物车结算时校验，自动移除已下架商品并提示用户 |
| 订单状态冲突 | 乐观锁冲突时返回"订单状态已变更，请刷新" |
| 权限不足 | 返回 HTTP 403 + "无权操作"，小程序拦截跳转至首页 |
| 数据库操作失败 | 记录错误日志，返回友好错误信息给客户端 |

## 测试策略

### 单元测试

- 每个云函数的核心业务逻辑抽取为纯函数，通过 Jest 进行单元测试
- 重点覆盖：库存计算、金额计算、乐观锁逻辑、支付签名验证

### 集成测试

- 使用微信云开发本地调试工具测试云函数与数据库的交互
- 验证支付回调签名验证逻辑

### 端到端测试

- 使用微信开发者工具自动化测试录制关键业务流程
- 覆盖流程：登录 -> 浏览 -> 加购 -> 下单 -> 代付 -> 还款 -> 完成

### 测试用例清单

| 用例 | 优先级 |
|------|--------|
| 用户授权登录成功 | P0 |
| 浏览商品分类和列表 | P0 |
| 搜索商品 | P1 |
| 加入购物车并下单 | P0 |
| 库存不足时下单被拒绝 | P0 |
| 代付方查看并代付订单 | P0 |
| 代付并发冲突处理 | P0 |
| 用户还款并完成订单 | P0 |
| 取消订单并恢复库存 | P1 |
| 管理员新增商品 | P0 |
| 管理员上下架商品 | P1 |
| 管理员修改用户角色 | P1 |
| 权限越权访问拒绝 | P1 |
| 支付回调幂等处理 | P0 |
| 支付失败处理 | P1 |

## 引用

[^1]: 微信云开发文档 - [小程序云开发](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html)
[^2]: 微信支付文档 - [JSAPI 支付](https://pay.weixin.qq.com/wiki/doc/apiv3/apis/chapter3_5_1.shtml)
