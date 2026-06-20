# 需求实施计划

- [ ] 1. 项目初始化与环境配置
  - [ ] 1.1 创建项目骨架目录结构
    - 创建 frontend/（React）、backend/（Express）、scripts/ 三个顶层目录
    - frontend 初始化 create-react-app 或 Vite + React
    - backend 初始化 Express + Mongoose + Redis 项目
    - 配置 ESLint + Prettier
    - 参考设计文档：目录结构
  - [ ] 1.2 配置 Nginx 反向代理
    - 编写 nginx.conf：静态文件服务 + `/api` 代理到 localhost:3001
    - 配置 `*.monkeycode-ai.online` allowed hosts
    - 参考需求 1：多端访问
  - [ ] 1.3 配置 Docker Compose（MongoDB + Redis）
    - 编写 docker-compose.yml 定义 MongoDB 和 Redis 服务
    - 配置数据持久化卷
  - [ ] 1.4 配置后端环境变量与数据库连接
    - 创建 .env 文件模板（MongoDB URI、Redis URL、JWT Secret、支付密钥等）
    - 编写 config/index.js 统一读取环境变量
    - 编写 models/index.js 建立 Mongoose 连接

- [ ] 2. 实现后端数据模型
  - [ ] 2.1 创建所有 Mongoose 数据模型
    - models/User.js（含 role 枚举、promoCode 唯一索引）
    - models/Category.js
    - models/Product.js（含 status 枚举、软删除）
    - models/Cart.js
    - models/Order.js（含 status 枚举、address 子文档、shipping 子文档、version 乐观锁、expireAt）
    - models/Payment.js（含 payType/channel 枚举、transactionId 唯一索引）
    - models/Setting.js（系统配置单文档）
    - models/PromoRecord.js
    - 参考需求 4~15、需求 19~24

- [ ] 3. 实现认证与权限中间件
  - [ ] 3.1 实现 JWT 认证中间件
    - middleware/auth.js：解析 Authorization header，验证 JWT，注入 req.user
    - utils/jwt.js：签发和验证 Token
    - 参考需求 3：用户注册与登录
  - [ ] 3.2 实现角色权限中间件
    - middleware/role.js：requireRole('admin'/'agent') 中间件
    - 403 返回统一 JSON 格式 { code: 403, msg: '无权操作' }
    - 参考需求 26：权限控制
  - [ ] 3.3 实现登录接口
    - routes/auth.js + controllers/auth.js
    - POST /api/auth/login/wechat（微信 OAuth code 换 OpenID，查询/创建用户）
    - POST /api/auth/login/phone（手机号+验证码）
    - POST /api/auth/send-sms（发送短信验证码）
    - GET /api/auth/me（返回当前用户信息和角色）

- [ ] 4. 检查点 - 认证与数据库连通正常

- [ ] 5. 实现商品与分类管理（后台）
  - [ ] 5.1 实现分类管理 API
    - routes/admin/categories.js：CRUD + 删除前关联检查
    - 参考需求 20：管理员分类管理
  - [ ] 5.2 实现商品管理 API
    - routes/admin/products.js：列表（分页+搜索+分类筛选）、新增、编辑、上下架、软删除
    - 图片上传 multer 中间件 + 静态资源服务
    - 参考需求 19：管理员商品管理
  - [ ] 5.3 实现前端分类管理页面
    - pages/admin/AdminCategories.jsx：列表展示、新增/编辑弹窗、删除确认
  - [ ] 5.4 实现前端商品管理页面
    - pages/admin/AdminProducts.jsx：列表（筛选+搜索+分页）、表单（名称、描述、价格、分类下拉、库存、图片上传）
    - 上下架切换、删除操作

- [ ] 6. 实现商城前端框架与模板系统
  - [ ] 6.1 搭建 React 前端基础框架
    - App.jsx：React Router 路由配置（17 个路由）
    - store/：Zustand 状态管理（user、cart、settings）
    - services/api.js：Axios 实例封装（拦截器注入 Token、统一错误处理）
    - 环境检测工具 utils/env.js（判断微信/QQ/浏览器环境）
    - 参考需求 1、需求 2
  - [ ] 6.2 实现模板注册与切换机制
    - templates/registry.js：11 套模板元数据注册表
    - App.jsx 启动时调用 GET /api/admin/settings 获取 activeTemplate
    - React.lazy + Suspense 动态加载对应模板组件和 CSS
    - 参考需求 2：十一套模板系统
  - [ ] 6.3 实现一套示例模板（美团）
    - templates/meituan/：首页、商品列表、商品详情、购物车、订单页组件
    - 完整 CSS 样式，1:1 还原美团外卖 UI 风格
    - 响应式适配移动端（微信/QQ/浏览器）

- [ ] 7. 实现用户端商品浏览
  - [ ] 7.1 实现后端商品查询 API
    - routes/products.js：公开接口，分页+分类筛选+关键词搜索
    - routes/categories.js：公开分类列表
    - 参考需求 4、需求 5
  - [ ] 7.2 实现前端商品展示页面
    - 首页：分类横向滚动 + 商品网格/列表 + 搜索栏
    - 商品详情页：轮播图（WebP）、名称、价格、描述、库存、加入购物车/立即下单
    - iOS 图片懒加载优化：loading="lazy" + Intersection Observer
    - 参考需求 4、需求 6

- [ ] 8. 检查点 - 模板系统与商品浏览可用

- [ ] 9. 实现购物车功能
  - [ ] 9.1 实现后端购物车 API
    - routes/cart.js：CRUD 四个接口
    - addToCart 校验商品存在且在售
    - 参考需求 7
  - [ ] 9.2 实现前端购物车页面
    - CartPage.jsx：商品列表、数量选择器、勾选/全选、实时金额计算
    - 去结算按钮携带已选商品
    - 结算前重新校验库存和上下架状态

- [ ] 10. 实现订单创建与用户订单管理
  - [ ] 10.1 实现后端订单 API
    - routes/orders.js：创建订单（库存校验+原子扣减+生成 orderNo+计算 expireAt）、我的订单列表（分页+状态筛选）、订单详情、取消订单（恢复库存）
    - 参考需求 8、需求 9
  - [ ] 10.2 实现前端下单确认页
    - OrderConfirm.jsx：商品列表、收货地址表单（姓名+手机+详细地址）
  - [ ] 10.3 实现前端订单列表与详情页
    - OrderList.jsx：订单卡片、状态筛选标签（待代付/已代付/配送中/已收货/已完成/已取消）
    - OrderDetail.jsx：订单信息、商品明细、地址、物流信息、操作按钮（根据状态动态显示）
    - 参考需求 9、需求 12、需求 13

- [ ] 11. 实现支付适配器层（多支付渠道）
  - [ ] 11.1 实现支付适配器基类与工厂
    - adapters/BaseAdapter.js：定义 pay()、verifyCallback()、queryStatus() 接口
    - adapters/PaymentFactory.js：根据 channel 参数返回对应适配器实例
    - 参考需求 11、需求 14
  - [ ] 11.2 实现微信支付适配器
    - adapters/wechat.js：JSAPI/H5 统一下单、回调签名验证
    - routes/pay/callback.js：POST /api/pay/callback/wechat
  - [ ] 11.3 实现支付宝适配器
    - adapters/alipay.js：手机网站支付（alipay.trade.wap.pay）、当面付（alipay.trade.precreate）
    - 回调签名验证（RSA/SHA256）
  - [ ] 11.4 实现易支付适配器
    - adapters/yipay.js：对接易支付 API（创建订单、查询订单、回调验签）
    - 配置易支付网关地址和密钥
  - [ ] 11.5 实现码支付适配器
    - adapters/mapay.js：对接码支付 API
  - [ ] 11.6 实现个人收款码适配器
    - adapters/qrcode-pay.js：返回后台配置的收款二维码图片
    - 支付方扫码付款后上传截图凭证
    - 管理员后台审核通过/驳回
    - 参考需求 11 第 5 项

- [ ] 12. 实现代付功能（多支付渠道）
  - [ ] 12.1 实现后端代付 API
    - routes/agent.js：待代付列表、发起代付（乐观锁+调用支付适配器）、代付记录
    - 支付渠道选择面板由前端展示，后端接收 channel 参数
    - 参考需求 10、需求 11
  - [ ] 12.2 实现前端代付中心页面
    - AgentCenter.jsx：待代付订单列表
    - AgentPayModal.jsx：支付渠道选择面板（5 个渠道图标+名称）
    - 个人收款码：展示二维码 -> 扫码支付 -> 上传凭证
  - [ ] 12.3 实现前端代付记录页面
    - AgentRecords.jsx：已代付订单列表，还款状态筛选

- [ ] 13. 实现订单发货与确认收货
  - [ ] 13.1 实现后端发货 API
    - PUT /api/admin/orders/:id/ship：填写物流公司和快递单号，status -> shipped
    - 参考需求 12
  - [ ] 13.2 实现后端确认收货 API
    - PUT /api/orders/:id/confirm：status -> received
    - 参考需求 13
  - [ ] 13.3 前端订单详情页集成发货和收货交互
    - 管理员端：发货表单（快递公司+单号）
    - 用户端：已发货订单展示物流信息 + 确认收货按钮

- [ ] 14. 实现用户还款功能（多支付渠道）
  - [ ] 14.1 实现后端还款 API
    - routes/repay.js：复用支付适配器工厂，payType 为 'user_repay'
    - 参考需求 14
  - [ ] 14.2 前端订单详情页集成还款入口
    - 已收货订单显示还款按钮 + 待还款金额
    - 复用支付渠道选择面板，发起还款

- [ ] 15. 检查点 - 代付与还款支付流程完整可用

- [ ] 16. 实现订单过期自动处理
  - [ ] 16.1 实现 order-expire.js 脚本
    - 查询 status='pending' AND expireAt < now 的订单
    - 批量更新 status='expired'，批量恢复库存
    - 记录过期时间
    - 参考需求 15
  - [ ] 16.2 配置 node-cron 调度
    - scripts/cron.js：编排所有定时任务
    - order-expire 每分钟执行
    - pay-sync 每 5 分钟执行（查询易支付/码支付 pending 支付状态）
    - auto-receive 每天凌晨执行（超时自动确认收货）
    - 参考需求 25

- [ ] 17. 实现支付成功跳转
  - [ ] 17.1 后端返回支付成功后的跳转 URL
    - 从 settings 中读取 paySuccessRedirectUrl
    - 代付成功和还款成功的响应中包含 redirectUrl 字段
    - 参考需求 16
  - [ ] 17.2 前端支付完成页实现跳转
    - 支付成功页面展示跳转按钮
    - 倒计时自动跳转（3 秒）

- [ ] 18. 实现推广二维码功能
  - [ ] 18.1 实现后端推广 API
    - POST /api/admin/qrcode/generate：使用 qrcode 库生成二维码，返回图片 URL
    - 推广参数编码：promoCode 或 userId
    - 推广落地页路由 GET /promo/:code：记录访问，302 重定向到商城首页并携带推广参数
    - 下单时关联 promoCode 到订单
    - 统计 API：GET /api/admin/promo-stats
    - 参考需求 17
  - [ ] 18.2 实现前端推广页面
    - 管理员页面 AdminPromo.jsx：生成按钮、预览二维码、下载
    - 代付方个人中心：我的推广码入口
    - PromoLanding.jsx：推广落地页（记录访问 -> 跳转）

- [ ] 19. 实现订单分享卡片自定义
  - [ ] 19.1 实现后端分享信息 API
    - GET /api/orders/:id/share：返回自定义标题、图标、描述
    - 标题和图标从 settings.shareCardTitle / settings.shareCardIcon 读取
    - 参考需求 18
  - [ ] 19.2 前端订单详情页集成分享
    - 微信环境：调用 wx.config 设置分享参数
    - QQ 环境：调用 mqq.ui.shareMessage
    - 浏览器环境：使用 Web Share API 或复制链接

- [ ] 20. 实现管理员系统配置页面
  - [ ] 20.1 实现后端配置 API
    - GET /api/admin/settings：返回当前所有配置
    - PUT /api/admin/settings：更新配置（模板、标题、过期时间、跳转URL、自定义文案、收款二维码图片）
    - 参考需求 24
  - [ ] 20.2 实现前端系统配置页面
    - AdminSettings.jsx：表单布局
    - 模板选择下拉（11 个选项带预览缩略图）
    - 订单过期时间输入（分钟）
    - 支付成功跳转 URL 输入
    - 分享卡片标题和图标上传
    - 自定义页面文字编辑器（按钮文案、状态标签、提示语）
    - 个人收款码图片上传/更新

- [ ] 21. 实现管理员订单管理页面
  - [ ] 21.1 实现后端订单管理 API
    - 列表（状态筛选+时间范围+分页）、详情、手动修改状态、发货、审核收款码凭证
    - 参考需求 21
  - [ ] 21.2 实现前端订单管理页面
    - AdminOrders.jsx：订单列表、筛选器、详情弹窗
    - 发货操作：填写物流表单
    - 个人收款码凭证审核：查看上传图片 -> 通过/驳回

- [ ] 22. 实现管理员用户管理
  - [ ] 22.1 实现后端用户管理 API
    - routes/admin/users.js：列表（角色筛选+分页）、修改角色、禁用/启用
    - 参考需求 22
  - [ ] 22.2 实现前端用户管理页面
    - AdminUsers.jsx：用户列表（头像、昵称、角色、状态、注册时间）
    - 角色下拉修改、状态开关

- [ ] 23. 实现管理员数据看板
  - [ ] 23.1 实现后端看板 API
    - GET /api/admin/dashboard：今日订单数、今日代付金额、待代付数、总用户数、总代付方数
    - 近 7/30 天趋势数据（每日订单数+代付金额）
    - 推广数据统计（访问数+下单数+转化率）
    - 参考需求 23
  - [ ] 23.2 实现前端数据看板页面
    - AdminDashboard.jsx：指标卡片（4 个）
    - Chart.js 绘制趋势折线图
    - 推广数据表格

- [ ] 24. 实现用户个人中心与权限路由守卫
  - [ ] 24.1 实现前端个人中心页面
    - UserCenter.jsx：头像、昵称、角色标签
    - 功能入口：我的订单、代付中心（代付方可见）、我的推广码、管理后台（管理员可见）
  - [ ] 24.2 实现前端路由权限守卫
    - components/ProtectedRoute.jsx：检查用户角色，无权限重定向首页
    - 管理后台路由 requireRole('admin')
    - 代付中心路由 requireRole('agent')
    - 参考需求 26

- [ ] 25. 检查点 - 管理后台全功能联调

- [ ] 26. 实现 PM2 部署配置与启动脚本
  - 编写 ecosystem.config.js（PM2 配置，含 scripts/cron.js）
  - 编写 start.sh：前端构建 + 后端启动 + Nginx 重载
  - 配置 vite.config.js 中的 allowedHosts（`.monkeycode-ai.online`）和 API 代理

- [ ]* 27. 编写单元测试
  - [ ]* 27.1 支付适配器单元测试（签名生成、回调验签）
  - [ ]* 27.2 订单状态流转逻辑测试
  - [ ]* 27.3 库存扣减与恢复逻辑测试

- [ ]* 28. 编写集成测试
  - [ ]* 28.1 完整下单->代付->发货->收货->还款流程集成测试
  - [ ]* 28.2 支付回调幂等性测试
  - [ ]* 28.3 乐观锁并发代付测试
  - [ ]* 28.4 订单过期自动取消测试
