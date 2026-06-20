# 需求实施计划

- [ ] 1. 项目初始化与环境配置
  - [ ] 1.1 创建微信小程序项目结构（app.js、app.json、app.wxss、project.config.json）
    - 配置小程序基础库版本、云开发环境 ID
    - 注册所有页面路由（14 个页面路径）
    - 配置全局 tabBar（首页、购物车、代付中心、个人中心）
  - [ ] 1.2 创建云函数目录结构和公共模块（cloudfunctions/）
    - 创建公共工具模块 common/utils.js（时间格式化、订单号生成、分页处理）
    - 创建公共常量模块 common/constants.js（订单状态枚举、用户角色枚举、支付类型枚举）
    - 创建权限校验中间件 common/auth.js（extractUser、requireRole）
  - [ ] 1.3 配置云数据库集合、索引和安全规则
    - 创建 users、categories、products、cart、orders、payments 共 6 个集合
    - 为 orders.orderNo、orders._openid、cart._openid、users._openid 创建唯一索引
    - 为 orders.status、orders.createdAt、products.categoryId 创建普通索引
    - 配置各集合的读写权限规则（需求 18：权限控制）

- [ ] 2. 检查点 - 确保项目骨架完整，云环境可连通

- [ ] 3. 实现用户登录与身份认证
  - [ ] 3.1 创建 login 云函数
    - 调用 wx.cloud.getWXContext() 获取 OPENID
    - 查询或创建 users 记录，返回用户角色和状态信息
    - 参考需求 1：用户注册与登录
  - [ ] 3.2 实现小程序端登录页面和全局登录状态管理
    - pages/index/index 首页增加登录入口
    - app.js 全局管理 userInfo 和登录态
    - 首次进入检查登录态，未登录展示授权按钮
    - 参考需求 1：用户注册与登录

- [ ] 4. 实现商品分类与商品数据管理（管理后台）
  - [ ] 4.1 创建 adminGetCategories、adminSaveCategory、adminDeleteCategory 云函数
    - adminGetCategories：查询所有分类，按 sortOrder 排序
    - adminSaveCategory：新增或编辑分类，校验名称非空
    - adminDeleteCategory：删除分类前检查关联商品，存在则拒绝（需求 14）
    - 参考需求 14：管理员分类管理
  - [ ] 4.2 创建 adminGetProducts、adminSaveProduct、adminUpdateProductStatus、adminDeleteProduct 云函数
    - adminSaveProduct：新增/编辑商品，支持云存储图片上传后的 fileID 存储
    - adminUpdateProductStatus：上架/下架切换
    - adminDeleteProduct：软删除（isDeleted=true）
    - 参考需求 13：管理员商品管理
  - [ ] 4.3 实现管理员端分类管理页面（pages/admin/categories）
    - 分类列表展示、新增/编辑弹窗、删除确认
    - 参考需求 14
  - [ ] 4.4 实现管理员端商品管理页面（pages/admin/products）
    - 商品列表（分页+搜索+分类筛选）、新增/编辑表单（含价格、库存、分类选择）
    - 图片上传使用 wx.chooseImage + wx.cloud.uploadFile
    - 上架/下架切换和删除操作
    - 参考需求 13

- [ ] 5. 实现用户端商品浏览
  - [ ] 5.1 创建 getCategories、getProducts、getProductDetail 云函数
    - getCategories：公开读取分类列表
    - getProducts：支持 categoryId 筛选、keyword 模糊搜索、分页，仅返回 status='on' 且 isDeleted=false 的商品
    - getProductDetail：按 productId 查询商品详情，校验商品是否在售
    - 参考需求 2、需求 3、需求 4
  - [ ] 5.2 实现商城首页（pages/index/index）
    - 分类横向滚动标签栏
    - 商品网格/列表展示，支持下拉刷新和上拉分页
    - 搜索栏，支持关键词搜索
    - 参考需求 2：商品分类浏览、需求 3：商品搜索
  - [ ] 5.3 实现商品详情页（pages/product/detail）
    - 商品图片轮播（支持预览放大）、名称、价格、描述、库存信息
    - 库存为 0 时禁用"加入购物车"和"立即下单"按钮
    - 支持加入购物车和立即下单两个操作入口
    - 参考需求 4：商品详情查看

- [ ] 6. 检查点 - 确保商品浏览和后台管理功能正常

- [ ] 7. 实现购物车功能
  - [ ] 7.1 创建 getCart、addToCart、updateCartItem、removeFromCart 云函数
    - addToCart：检查商品存在且在售、库存充足，商品已存在则增加数量
    - updateCartItem：更新指定商品数量，数量为 0 时移除
    - 参考需求 5：购物车管理
  - [ ] 7.2 实现购物车页面（pages/cart/index）
    - 商品列表展示（图片、名称、单价、数量选择器、小计）
    - 勾选/全选功能、实时计算合计金额
    - 删除商品、修改数量
    - "去结算"按钮携带已选商品跳转下单确认页
    - 结算时校验商品状态和库存（参考需求 5 第 6 项）

- [ ] 8. 实现订单创建与用户订单管理
  - [ ] 8.1 创建 createOrder、getMyOrders、getOrderDetail、cancelOrder 云函数
    - createOrder：校验库存并原子扣减（_.inc(-quantity)），生成唯一 orderNo（时间戳+随机数），创建 pending 状态订单
    - cancelOrder：仅 pending 状态可取消，恢复库存（_.inc(+quantity)）
    - 参考需求 6：用户下单、需求 7：用户订单管理
  - [ ] 8.2 实现下单确认页（pages/order/confirm）
    - 展示选购商品列表、数量、单价、合计金额
    - 确认下单后调用 createOrder 并跳转订单详情页
  - [ ] 8.3 实现订单列表页（pages/order/list）
    - 订单卡片展示（商品缩略图、订单号、金额、状态标签）
    - 状态筛选标签（全部/待代付/已代付/已完成/已取消）
    - 分页加载
    - 参考需求 7
  - [ ] 8.4 实现订单详情页（pages/order/detail）
    - 完整订单信息展示（订单号、商品明细、金额、状态、时间）
    - 根据订单状态展示不同操作按钮（取消/还款）
    - 已代付订单显示代付方信息
    - 参考需求 7 第 3~5 项

- [ ] 9. 实现微信支付集成
  - [ ] 9.1 创建 paymentCallback 云函数
    - 接收微信支付结果通知回调（XML/JSON）
    - 验证回调签名（使用商户 APIv3 密钥）
    - 幂等处理：仅 pending 状态的 payment 记录更新为 success
    - 根据 payType 更新对应订单状态（agent_pay -> status=paid, user_repay -> status=completed）
    - 参考需求 12：微信支付集成
  - [ ] 9.2 创建微信支付统一下单工具模块（common/pay.js）
    - 封装统一下单 API 调用、签名生成
    - 二次签名生成小程序调起支付参数
    - 返回 prepay_id 和支付参数

- [ ] 10. 实现代付方代付功能
  - [ ] 10.1 创建 getPendingOrders、agentPay、getAgentPayRecords 云函数
    - getPendingOrders：查询 status='pending' 的订单，按时间倒序分页
    - agentPay：乐观锁检查（version 匹配），调用微信支付统一下单，创建 payment 记录
    - getAgentPayRecords：查询当前代付方代付的订单，支持按还款状态筛选
    - 参考需求 8：代付方查看待代付订单、需求 9：代付方执行代付、需求 10：代付方查看代付记录
  - [ ] 10.2 实现代付中心页面（pages/agent/index）
    - 待代付订单列表，点击某条进入订单详情
    - 订单详情页增加"确认代付"按钮
    - 确认后代付：调用 agentPay 获取支付参数 -> 唤起微信支付 -> 支付成功刷新
    - 参考需求 8、需求 9
  - [ ] 10.3 实现代付记录页面（pages/agent/records）
    - 显示当前代付方的代付记录，支持未还款/已还款筛选
    - 参考需求 10

- [ ] 11. 实现用户还款功能
  - [ ] 11.1 创建 userRepay 云函数
    - 校验订单 status='paid' 且还款状态未完成
    - 调用微信支付统一下单，创建 payment 记录（payType='user_repay'）
    - 返回支付参数给客户端
    - 参考需求 11：用户还款
  - [ ] 11.2 在订单详情页（pages/order/detail）集成还款入口
    - paid 状态订单展示"确认还款"按钮
    - 点击后调用 userRepay 并唤起微信支付
    - 支付成功后更新订单状态为 completed
    - 参考需求 11

- [ ] 12. 检查点 - 确保代付和还款支付流程完整可用

- [ ] 13. 实现管理员订单管理
  - [ ] 13.1 创建 adminGetOrders、adminUpdateOrderStatus 云函数
    - adminGetOrders：全部订单查询，支持按状态和时间范围筛选
    - adminUpdateOrderStatus：管理员手动修改订单状态（异常处理场景）
    - 参考需求 15：管理员订单管理
  - [ ] 13.2 实现管理员订单管理页面（pages/admin/orders）
    - 订单列表（筛选+搜索+分页）
    - 订单详情查看
    - 手动修改订单状态功能

- [ ] 14. 实现管理员用户管理
  - [ ] 14.1 创建 adminGetUsers、adminUpdateUser 云函数
    - adminGetUsers：获取所有用户列表，支持按角色筛选
    - adminUpdateUser：修改用户角色（user/agent/admin）或状态（active/disabled）
    - 参考需求 16：管理员用户管理
  - [ ] 14.2 实现管理员用户管理页面（pages/admin/users）
    - 用户列表（昵称、角色、状态、注册时间）
    - 角色修改（普通用户 <-> 代付方）
    - 状态切换（启用/禁用）

- [ ] 15. 实现管理员数据看板
  - [ ] 15.1 创建 adminGetDashboard 云函数
    - 统计今日新增订单数、今日代付总金额、当前待代付订单数
    - 统计总用户数和总代付方数
    - 统计近 7 天每日订单数和代付金额（用于折线图）
    - 参考需求 17：管理员数据看板
  - [ ] 15.2 实现数据看板页面（pages/admin/dashboard）
    - 指标卡片展示（订单数、代付金额等）
    - 使用 Canvas 绘制近 7 天趋势折线图

- [ ] 16. 实现权限控制与全局安全
  - [ ] 16.1 完善云函数权限校验
    - 所有管理员云函数在入口处校验用户 role==='admin'
    - 代付方云函数校验 role==='agent'
    - 非授权访问返回 { code: 403, msg: '无权操作' }
    - 参考需求 18：权限控制
  - [ ] 16.2 小程序端权限路由守卫
    - 在 app.js 中封装云函数调用，拦截 403 返回并提示跳转首页
    - 管理后台页面入口仅在 role==='admin' 时显示
    - 代付中心入口仅在 role==='agent' 时显示

- [ ] 17. 实现用户个人中心与全局导航
  - [ ] 17.1 实现个人中心页面（pages/user/index）
    - 显示用户头像、昵称、角色
    - 订单入口跳转、代付中心入口（代付方可见）
    - 管理后台入口（管理员可见）
    - 参考需求 7、需求 18
  - [ ] 17.2 完善 tabBar 全局导航
    - 首页、购物车、代付中心（仅代付方）、个人中心
    - 管理员通过个人中心进入后台，不在 tabBar 显示

- [ ] 18. 创建 adminGetPaymentLogs 云函数与支付记录页面
  - 实现支付流水查询（支持分页），管理员可在后台查看所有交易记录
  - 参考需求 12 第 5 项

- [ ] 19. 检查点 - 全功能联调验证，确保各角色流程畅通

- [ ]* 20. 编写单元测试
  - [ ]* 20.1 为核心工具模块编写单元测试（common/utils.js）
    - 订单号生成唯一性测试
    - 时间格式化正确性测试
  - [ ]* 20.2 为支付签名逻辑编写单元测试（common/pay.js）
    - 签名生成正确性测试
    - 回调签名验证测试
  - [ ]* 20.3 为订单状态流转逻辑编写单元测试
    - 正常流转路径测试
    - 非法状态转换拒绝测试

- [ ]* 21. 编写集成测试
  - [ ]* 21.1 库存扣减与恢复集成测试
    - 并发下单库存正确性验证
    - 取消订单库存恢复验证
  - [ ]* 21.2 支付回调幂等性集成测试
    - 重复回调仅处理一次
    - 签名错误拒绝处理
  - [ ]* 21.3 代付乐观锁并发测试
    - 同一订单被多个代付方同时确认
    - 仅第一个成功，其余返回冲突提示
