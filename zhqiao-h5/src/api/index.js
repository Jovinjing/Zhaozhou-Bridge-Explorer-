/**
 * 赵州桥科普 — 统一 API 服务层
 *
 * 所有后端接口的封装，一份配置全局可用。
 * 后端已有端点已标 ✅，待实现标 🚧。
 */
import config from '../config.js'

const BASE = config.API_BASE

// ─── 通用请求工具 ────────────────────────────────────────────────
async function get(path) {
  const resp = await fetch(`${BASE}${path}`)
  if (!resp.ok) throw new Error(`GET ${path} ${resp.status}`)
  return resp.json()
}

async function post(path, body) {
  const resp = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!resp.ok) throw new Error(`POST ${path} ${resp.status}`)
  return resp.json()
}

async function put(path, body) {
  const resp = await fetch(`${BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!resp.ok) throw new Error(`PUT ${path} ${resp.status}`)
  return resp.json()
}

async function del(path) {
  const resp = await fetch(`${BASE}${path}`, { method: 'DELETE' })
  if (!resp.ok) throw new Error(`DELETE ${path} ${resp.status}`)
  return resp.json()
}

// ─── ===== AI 导游服务 ✅ ===== ───────────────────────────────────

/**
 * SSE 流式聊天（同 ai.js，此处保留为快捷入口）
 */
export { createSseConnection, callAgent, checkHealth } from './ai.js'

/**
 * 非流式 AI 解释
 * POST /api/ai/explain
 */
export function aiExplain(question, sessionId, componentName) {
  return post('/api/ai/explain', { question, sessionId, componentName })
}

/**
 * 清除会话
 * DELETE /api/ai/session/{sessionId}
 */
export function aiClearSession(sessionId) {
  return del(`/api/ai/session/${sessionId}`)
}

// ─── ===== 用户服务 ✅ ===== ──────────────────────────────────────

/**
 * 登录
 * POST /api/user/login  →  body: {username, password}
 */
export function userLogin(username, password) {
  return post('/api/user/login', { username, password })
}

/**
 * 注册
 * POST /api/user/register  →  body: {username, password, nickname, email}
 */
export function userRegister(username, password, nickname, email) {
  return post('/api/user/register', { username, password, nickname, email })
}

/**
 * 获取用户信息
 * GET /api/user/users/{id}
 */
export function userGet(id) {
  return get(`/api/user/users/${id}`)
}

/**
 * 更新用户
 * PUT /api/user/users/{id}  →  body 内只传要改的字段
 */
export function userUpdate(id, data) {
  return put(`/api/user/users/${id}`, data)
}

/**
 * 删除用户
 * DELETE /api/user/users/{id}
 */
export function userDelete(id) {
  return del(`/api/user/users/${id}`)
}

// ─── ===== 地址服务 ✅ ===== ──────────────────────────────────────

/**
 * 获取地址列表
 * GET /api/user/address
 */
export function addressList(userId) {
  const params = userId ? `?userId=${userId}` : ''
  return get(`/api/user/address${params}`)
}

/**
 * 获取地址详情
 * GET /api/user/address/{id}
 */
export function addressGet(id) {
  return get(`/api/user/address/${id}`)
}

/**
 * 新增地址
 * POST /api/user/address
 */
export function addressCreate(data) {
  return post('/api/user/address', data)
}

/**
 * 更新地址
 * PUT /api/user/address/{id}
 */
export function addressUpdate(id, data) {
  return put(`/api/user/address/${id}`, data)
}

/**
 * 删除地址
 * DELETE /api/user/address/{id}
 */
export function addressDelete(id) {
  return del(`/api/user/address/${id}`)
}

// ─── ===== 文创商店服务 ✅ ===== ──────────────────────────────────

/**
 * 商品列表
 * GET /api/cultural/products?page=1&pageSize=10&category=xxx
 * 返回 ApiResponse<Page>，需从 data.content 拿列表
 */
export function productList(page = 1, pageSize = 10, category = '') {
  const params = new URLSearchParams({ page, pageSize })
  if (category) params.set('category', category)
  return get(`/api/cultural/products?${params.toString()}`)
}

/**
 * 商品详情
 * GET /api/cultural/products/{id}
 */
export function productGet(id) {
  return get(`/api/cultural/products/${id}`)
}

/**
 * 锁定库存 🚧
 * POST /api/cultural/products/{id}/lock?quantity=xxx
 */
export function productLock(id, qty) {
  return post(`/api/cultural/products/${id}/lock?quantity=${qty}`, {})
}

/**
 * 解锁库存 🚧
 * POST /api/cultural/products/{id}/unlock?quantity=xxx
 */
export function productUnlock(id, qty) {
  return post(`/api/cultural/products/${id}/unlock?quantity=${qty}`, {})
}

// ─── 购物车 ✅ ──────────────────────────────────────────────────

/**
 * 添加购物车
 * POST /api/cultural/cart
 * body: {userId, productId, quantity}
 */
export function cartAdd(userId, productId, qty) {
  return post('/api/cultural/cart', { userId: String(userId), productId, quantity: qty })
}

/**
 * 获取购物车
 * GET /api/cultural/cart?userId=xxx
 */
export function cartGet(userId) {
  return get(`/api/cultural/cart?userId=${userId}`)
}

// ─── 文创资讯 ✅ ────────────────────────────────────────────────

/**
 * 资讯列表
 * GET /api/cultural/info
 */
export function culturalInfoList() {
  return get('/api/cultural/info')
}

/**
 * 资讯详情
 * GET /api/cultural/info/{id}
 */
export function culturalInfoGet(id) {
  return get(`/api/cultural/info/${id}`)
}

/**
 * 全部资讯
 * GET /api/cultural/info/all
 */
export function culturalInfoAll() {
  return get('/api/cultural/info/all')
}

// ─── 预约服务 ✅ ────────────────────────────────────────────────

/**
 * 创建预约
 * POST /api/cultural/reservation
 */
export function reservationCreate(data) {
  return post('/api/cultural/reservation', data)
}

/**
 * 查询预约
 * GET /api/cultural/reservation?userId=xxx
 */
export function reservationList(userId) {
  return get(`/api/cultural/reservation?userId=${userId}`)
}

// ─── ===== 订单服务 🚧 ===== ──────────────────────────────────────

/**
 * 订单列表 🚧
 * GET /api/order/all
 */
export function orderList() {
  return get('/api/order/all')
}

/**
 * 订单详情 🚧
 * GET /api/order/{id}
 */
export function orderGet(id) {
  return get(`/api/order/${id}`)
}

/**
 * 按订单号查询 🚧
 * GET /api/order/no/{orderNo}
 */
export function orderGetByNo(orderNo) {
  return get(`/api/order/no/${orderNo}`)
}

/**
 * 按用户查订单 🚧
 * GET /api/order/user/{userId}
 */
export function orderListByUser(userId) {
  return get(`/api/order/user/${userId}`)
}

/**
 * 创建门票订单 🚧
 * POST /api/order/create/ticket
 */
export function orderCreateTicket(data) {
  return post('/api/order/create/ticket', data)
}

/**
 * 创建文创订单 🚧
 * POST /api/order/create/cultural
 */
export function orderCreateCultural(data) {
  return post('/api/order/create/cultural', data)
}

/**
 * 支付 🚧
 * POST /api/order/pay
 */
export function orderPay(orderId, method) {
  return post('/api/order/pay', { orderId, method })
}

/**
 * 取消订单 🚧
 * POST /api/order/{id}/cancel
 */
export function orderCancel(id) {
  return post(`/api/order/${id}/cancel`)
}

/**
 * 退款 🚧
 * POST /api/order/{id}/refund
 */
export function orderRefund(id) {
  return post(`/api/order/${id}/refund`)
}

// ─── ===== 商品服务（旧） 🚧 ===== ────────────────────────────────

/**
 * 所有商品
 * GET /api/goods/all
 */
export function goodsAll() {
  return get('/api/goods/all')
}

/**
 * 单个商品
 * GET /api/goods/one?id=xxx
 */
export function goodsOne(id) {
  return get(`/api/goods/one?id=${id}`)
}

/**
 * 门票列表
 * GET /api/goods/tickets
 */
export function ticketList() {
  return get('/api/goods/tickets')
}

/**
 * 门票详情
 * GET /api/goods/tickets/{id}
 */
export function ticketGet(id) {
  return get(`/api/goods/tickets/${id}`)
}

/**
 * 按类型查门票
 * GET /api/goods/tickets/type/{type}
 */
export function ticketListByType(type) {
  return get(`/api/goods/tickets/type/${type}`)
}

/**
 * 热力图数据（日期范围）
 * GET /api/goods/tickets/heatmap/range?startDate=xxx&endDate=xxx
 */
export function heatmapRange(startDate, endDate) {
  return get(`/api/goods/tickets/heatmap/range?startDate=${startDate}&endDate=${endDate}`)
}
