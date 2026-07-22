/**
 * 个人中心页 — 接入真实用户数据
 */
import { useState, useEffect } from 'react'
import Icon from '../components/Icon.jsx'
import { ITINERARY_INIT } from '../constants/bridgeData.js'
import { userUpdate, ticketList, orderCreateTicket, heatmapRange, orderListByUser } from '../api/index.js'

const NAV_ITEMS = [
  { key: 'orders', label: '我的订单', icon: 'baggageClaim' },
  { key: 'tickets', label: '门票预订', icon: 'ticket' },
  { key: 'reservation', label: '预约打卡', icon: 'calendarCheck' },
  { key: 'itinerary', label: '行程规划', icon: 'mapPinCheck' },
  { key: 'cart', label: '购物车', icon: 'shoppingCart' },
  { key: 'info', label: '个人信息', icon: 'circleUser' },
]

export default function ProfilePage({ isLoggedIn, user, tab, setTab, cart, removeFromCart, updateQty, setPage, onGoToCheckout }) {
  const [itinerary] = useState(ITINERARY_INIT)
  const [userName, setUserName] = useState(user?.nickname || user?.username || '张明')
  const [userEmail, setUserEmail] = useState(user?.email || 'zhang@example.com')
  const [userPhone, setUserPhone] = useState(user?.phone || '')
  const [userBio, setUserBio] = useState('热爱历史文化，喜欢探访古迹。')
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')

  // ── 门票预订状态 ──
  const [ticketTypes, setTicketTypes] = useState([])
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [visitDate, setVisitDate] = useState('')
  const [ticketQty, setTicketQty] = useState(1)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingMsg, setBookingMsg] = useState('')
  const [bookingMsgOk, setBookingMsgOk] = useState(false)

  // ── 热力图 ──
  const now = new Date()
  const [heatmapYear, setHeatmapYear] = useState(now.getFullYear())
  const [heatmapMonth, setHeatmapMonth] = useState(now.getMonth() + 1)
  const [heatmapStats, setHeatmapStats] = useState({ totalReservations: 0, peakCount: 0, peakDay: '' })
  const [heatmapCells, setHeatmapCells] = useState([])
  const weekDays = ['一', '二', '三', '四', '五', '六', '日']

  // ── 订单列表 ──
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [orderFilter, setOrderFilter] = useState('ALL') // ALL | PENDING | PAID | CANCELLED

  const ORDER_STATUS_MAP = {
    ALL: '全部',
    PENDING: '待付款',
    PAID: '已支付',
    CANCELLED: '已取消',
    REFUNDING: '退款中',
    REFUNDED: '已退款',
  }

  const loadOrders = async () => {
    if (!user?.id) return
    setOrdersLoading(true)
    try {
      const res = await orderListByUser(user.id)
      if (res.success && Array.isArray(res.data)) {
        setOrders(res.data)
      }
    } catch {}
    setOrdersLoading(false)
  }

  useEffect(() => {
    if (user?.id) loadOrders()
  }, [user?.id])

  const filteredOrders = orderFilter === 'ALL'
    ? orders
    : orders.filter(o => o.status === orderFilter)

  const getHeatmapColor = count => {
    if (count <= 0) return '#ebedf0'
    if (count <= 50) return '#c6e48b'
    if (count <= 100) return '#7bc96f'
    if (count <= 160) return '#239a3b'
    return '#196e2b'
  }

  const generateHeatmapData = async (year, month) => {
    const daysInMonth = new Date(year, month, 0).getDate()
    const startDate = `${year}-${String(month).padStart(2,'0')}-01`
    const endDate = `${year}-${String(month).padStart(2,'0')}-${String(daysInMonth).padStart(2,'0')}`
    try {
      const res = await heatmapRange(startDate, endDate)
      if (res.success && Array.isArray(res.data)) {
        // 按日期汇总所有时段 count
        const dateCountMap = {}
        res.data.forEach(item => {
          const day = parseInt(item.date.split('-')[2], 10)
          dateCountMap[day] = (dateCountMap[day] || 0) + item.count
        })
        buildHeatmapCells(year, month, daysInMonth, dateCountMap)
        return
      }
    } catch {}
    // 降级：随机模拟
    const fallback = {}
    for (let d = 1; d <= daysInMonth; d++) {
      fallback[d] = Math.floor(Math.random() * 120)
    }
    buildHeatmapCells(year, month, daysInMonth, fallback)
  }

  const buildHeatmapCells = (year, month, daysInMonth, dateCountMap) => {
    const firstDow = new Date(year, month - 1, 1).getDay()
    const startPad = firstDow === 0 ? 6 : firstDow - 1
    const cells = []
    for (let i = 0; i < startPad; i++) cells.push({ day: 0, count: -1, isEmpty: true })
    let total = 0, peakCnt = 0, peakDay = ''
    for (let d = 1; d <= daysInMonth; d++) {
      const count = dateCountMap[d] || 0
      cells.push({ day: d, count, isEmpty: false })
      total += count
      if (count > peakCnt) { peakCnt = count; peakDay = `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}` }
    }
    setHeatmapCells(cells)
    setHeatmapStats({ totalReservations: total, peakCount: peakCnt, peakDay })
  }

  useEffect(() => {
    generateHeatmapData(heatmapYear, heatmapMonth)
  }, [heatmapYear, heatmapMonth])

  useEffect(() => {
    ticketList().then(res => {
      if (res.success && Array.isArray(res.data)) {
        setTicketTypes(res.data)
        if (res.data.length > 0) setSelectedTicket(res.data[0])
      }
    }).catch(() => {})
  }, [])

  if (!isLoggedIn) {
    return (
      <div className="profile-guard">
        <div className="profile-guard-icon"><Icon name="lock" size={32} /></div>
        <h2>请先登录查看个人主页</h2>
        <button className="profile-guard-btn" onClick={() => setPage('auth')}>前往登录</button>
      </div>
    )
  }

  const cartTotal = cart.reduce((sum, i) => sum + i.product.price * i.qty, 0)
  const cartQty = cart.reduce((s, i) => s + i.qty, 0)

  const handleSave = async () => {
    if (!user?.id) {
      setSaveError('未获取到用户ID，无法保存')
      return
    }
    setSaveError('')
    try {
      const res = await userUpdate(user.id, {
        nickname: userName,
        email: userEmail,
        phone: userPhone,
      })
      if (res.success) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      } else {
        setSaveError(res.message || '保存失败')
      }
    } catch {
      setSaveError('网络错误，请检查后端服务')
    }
  }

  // ── 收货地址 ──
  const [addresses, setAddresses] = useState([])
  const [addrSubTab, setAddrSubTab] = useState('info') // info | address
  const [editingAddrId, setEditingAddrId] = useState(null)
  const [addrForm, setAddrForm] = useState({ name: '', phone: '', province: '', city: '', district: '', detail: '', isDefault: false })
  const [addrLoading, setAddrLoading] = useState(false)
  const [addrMsg, setAddrMsg] = useState('')
  const [addrMsgOk, setAddrMsgOk] = useState(false)

  const loadAddresses = async () => {
    if (!user?.id) return
    try {
      const { addressList } = await import('../api/index.js')
      const res = await addressList(user.id)
      if (res.success && Array.isArray(res.data)) {
        setAddresses(res.data)
      }
    } catch (e) { console.warn('loadAddresses error', e) }
  }
  useEffect(() => {
    if (user?.id) loadAddresses()
  }, [user?.id])

  const handleAddrSave = async () => {
    if (!addrForm.name || !addrForm.phone || !addrForm.detail) {
      setAddrMsg('请填写完整地址信息'); return
    }
    setAddrLoading(true); setAddrMsg('')
    try {
      const { addressCreate, addressUpdate } = await import('../api/index.js')
      const payload = { ...addrForm, isDefault: addrForm.isDefault ? 1 : 0 }
      let res
      if (editingAddrId) {
        res = await addressUpdate(editingAddrId, payload)
      } else {
        res = await addressCreate({ ...payload, userId: user.id })
      }
      if (res.success) {
        setAddrMsg(editingAddrId ? '地址已更新' : '地址已添加'); setAddrMsgOk(true)
        setAddrForm({ name: '', phone: '', province: '', city: '', district: '', detail: '', isDefault: false })
        setEditingAddrId(null)
        loadAddresses()
      } else {
        setAddrMsg(res.error || '操作失败'); setAddrMsgOk(false)
      }
    } catch {
      setAddrMsg('网络错误'); setAddrMsgOk(false)
    } finally { setAddrLoading(false) }
  }

  const handleAddrDelete = async (id) => {
    try {
      const { addressDelete } = await import('../api/index.js')
      const res = await addressDelete(id)
      if (res.success) loadAddresses()
    } catch {}
  }

  const handleAddrEdit = (addr) => {
    setAddrForm({
      name: addr.name || '',
      phone: addr.phone || '',
      province: addr.province || '',
      city: addr.city || '',
      district: addr.district || '',
      detail: addr.detail || '',
      isDefault: !!addr.isDefault,
    })
    setEditingAddrId(addr.id)
  }

  // ── 门票下单 ──
  const [bookingConfirm, setBookingConfirm] = useState(null) // { show: false }

  const handleBookTicket = async () => {
    if (!user?.id) { setBookingMsg('请先登录'); setBookingMsgOk(false); return }
    if (!selectedTicket) { setBookingMsg('请选择票种'); setBookingMsgOk(false); return }
    if (!visitDate) { setBookingMsg('请选择游览日期'); setBookingMsgOk(false); return }
    // 确认环节
    setBookingConfirm({
      show: true,
      ticketName: selectedTicket.name,
      ticketPrice: selectedTicket.price,
      date: visitDate,
      qty: ticketQty,
      total: (selectedTicket.price * ticketQty).toFixed(2),
    })
  }

  const confirmBooking = async () => {
    setBookingConfirm(null)
    setBookingLoading(true); setBookingMsg('')
    try {
      const res = await orderCreateTicket({
        userId: user.id,
        itemId: selectedTicket.id,
        quantity: ticketQty,
        visitDate,
      })
      if (res.success) {
        setBookingMsg('预订成功！可在"我的订单"查看'); setBookingMsgOk(true)
        setTicketQty(1); setVisitDate('')
      } else {
        setBookingMsg(res.error || '下单失败，请重试'); setBookingMsgOk(false)
      }
    } catch {
      setBookingMsg('网络错误，请检查后端服务'); setBookingMsgOk(false)
    } finally {
      setBookingLoading(false)
    }
  }

  const cancelConfirmBooking = () => setBookingConfirm(null)

  // ── 预约打卡 ──
  const [reserveDate, setReserveDate] = useState('')
  const [reserveTime, setReserveTime] = useState('09:00-10:00')
  const [reserveNote, setReserveNote] = useState('')
  const [reserveLoading, setReserveLoading] = useState(false)
  const [reserveMsg, setReserveMsg] = useState('')
  const [reserveMsgOk, setReserveMsgOk] = useState(false)
  const TIME_SLOTS = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00', '16:00-17:00']

  const handleReserve = async () => {
    if (!user?.id) { setReserveMsg('请先登录'); setReserveMsgOk(false); return }
    if (!reserveDate) { setReserveMsg('请选择日期'); setReserveMsgOk(false); return }
    setReserveLoading(true); setReserveMsg('')
    try {
      const { reservationCreate } = await import('../api/index.js')
      const res = await reservationCreate({
        userId: user.id,
        date: reserveDate,
        timeSlot: reserveTime,
        remark: reserveNote,
      })
      if (res.success) {
        setReserveMsg('预约成功！'); setReserveMsgOk(true)
        setReserveNote('')
      } else {
        setReserveMsg(res.error || '预约失败，请重试'); setReserveMsgOk(false)
      }
    } catch {
      setReserveMsg('网络错误，请检查后端服务'); setReserveMsgOk(false)
    } finally {
      setReserveLoading(false)
    }
  }

  return (
    <div className="profile-page">
      {/* 侧栏 */}
      <div className="profile-sidebar">
        <div className="profile-avatar">
          <div className="profile-avatar-circle">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="avatar" className="profile-avatar-img" />
            ) : (
              (userName || '?').slice(0, 1)
            )}
          </div>
          <p className="profile-name">{userName}</p>
          <p className="profile-email">{userEmail}</p>
        </div>

        <nav className="profile-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.key}
              className={`profile-nav-item ${tab === item.key ? 'active' : ''}`}
              onClick={() => setTab(item.key)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {item.key === 'cart' && cartQty > 0 && (
                <span className="profile-nav-badge">{cartQty}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* 主内容 */}
      <div className="profile-main">
        {/* 订单 */}
        {tab === 'orders' && (
          <div>
            <h2 className="profile-section-title">我的订单</h2>

            {/* 状态筛选栏 */}
            <div className="order-filter-bar">
              {Object.entries(ORDER_STATUS_MAP).map(([key, label]) => (
                <button
                  key={key}
                  className={`order-filter-btn ${orderFilter === key ? 'active' : ''}`}
                  onClick={() => setOrderFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            {ordersLoading ? (
              <div className="order-empty">加载中...</div>
            ) : filteredOrders.length === 0 ? (
              <div className="order-empty">暂无订单</div>
            ) : (
              <div className="profile-orders">
                {filteredOrders.map(o => (
                  <div key={o.id} className="profile-order-card">
                    <div className="profile-order-top">
                      <span className="profile-order-id">#{o.orderNo}</span>
                      <span className={`profile-order-status ${
                        o.status === 'PAID' ? 'done' :
                        o.status === 'PENDING' ? 'pending' :
                        o.status === 'CANCELLED' ? 'cancelled' :
                        o.status === 'REFUNDED' ? 'refunded' : 'progress'
                      }`}>
                        {ORDER_STATUS_MAP[o.status] || o.status}
                      </span>
                    </div>
                    <p className="profile-order-items">
                      {o.itemName} × {o.quantity}
                      {o.visitDate && <span className="order-visit-date"> · {o.visitDate}</span>}
                    </p>
                    <div className="profile-order-bottom">
                      <span className="profile-order-date">{o.createTime?.slice(0, 10)}</span>
                      <div className="profile-order-actions">
                        {o.status === 'PENDING' && (
                          <button
                            className="order-cancel-btn"
                            onClick={async () => {
                              const { orderCancel } = await import('../api/index.js')
                              try {
                                await orderCancel(o.id)
                                loadOrders()
                              } catch {}
                            }}
                          >取消</button>
                        )}
                        <span className="profile-order-amount">¥{(o.totalAmount || o.price * o.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 预约打卡 */}
        {tab === 'reservation' && (
          <div>
            <h2 className="profile-section-title">预约打卡</h2>

            {reserveMsg && (
              <div className={`ticket-msg ${reserveMsgOk ? 'ticket-msg-ok' : 'ticket-msg-err'}`}>
                <Icon name={reserveMsgOk ? 'check' : 'x'} size={14} />
                {reserveMsg}
              </div>
            )}

            <div className="reserve-form-card">
              <div className="reserve-field">
                <label>游览日期</label>
                <input
                  type="date"
                  value={reserveDate}
                  onChange={e => setReserveDate(e.target.value)}
                  className="ticket-date-input"
                  min={new Date().toISOString().slice(0, 10)}
                  max={new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)}
                />
              </div>

              <div className="reserve-field">
                <label>选择时段</label>
                <div className="reserve-time-list">
                  {TIME_SLOTS.map(slot => (
                    <button
                      key={slot}
                      className={`reserve-time-btn ${reserveTime === slot ? 'active' : ''}`}
                      onClick={() => setReserveTime(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="reserve-field">
                <label>备注（选填）</label>
                <textarea
                  value={reserveNote}
                  onChange={e => setReserveNote(e.target.value)}
                  className="reserve-note-input"
                  placeholder="如：需要无障碍通道、携带儿童等"
                  rows={3}
                />
              </div>

              <button
                className="reserve-submit"
                onClick={handleReserve}
                disabled={reserveLoading}
              >
                {reserveLoading ? '提交中...' : '确认预约'}
              </button>
            </div>
          </div>
        )}

        {/* 行程 */}
        {tab === 'itinerary' && (
          <div>
            <h2 className="profile-section-title">行程规划</h2>
            <div className="profile-itinerary">
              {itinerary.map(item => (
                <div key={item.id} className="profile-itinerary-item">
                  <div className="profile-it-date">
                    <span className="profile-it-day">{item.date}</span>
                    <span className="profile-it-time">{item.time}</span>
                  </div>
                  <div className="profile-it-line" />
                  <div className="profile-it-activity">{item.activity}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 门票预订 */}
        {tab === 'tickets' && (
          <div>
            <h2 className="profile-section-title">门票预订</h2>

            {bookingMsg && (
              <div className={`ticket-msg ${bookingMsgOk ? 'ticket-msg-ok' : 'ticket-msg-err'}`}>
                <Icon name={bookingMsgOk ? 'check' : 'x'} size={14} />
                {bookingMsg}
              </div>
            )}

            <div className="ticket-layout">
              {/* 左侧表单卡片 */}
              <div className="ticket-form-card">
                {/* 票种选择 */}
                <div className="ticket-field">
                  <label>选择票种</label>
                  <div className="ticket-type-list">
                    {ticketTypes.map(t => (
                      <button
                        key={t.id}
                        className={`ticket-type-btn ${selectedTicket?.id === t.id ? 'active' : ''}`}
                        onClick={() => setSelectedTicket(t)}
                      >
                        <span className="ticket-type-name">{t.name}</span>
                        <span className={`ticket-stock-tag ${
                          t.stock > 10 ? 'stock-ok' : t.stock > 0 ? 'stock-warn' : 'stock-sold'
                        }`}>
                          {t.stock > 10 ? '充足' : t.stock > 0 ? '紧张' : '售罄'}
                        </span>
                        <span className="ticket-type-price">
                          {t.price === 0 ? '免费预约' : `¥${t.price}`}
                        </span>
                        <span className="ticket-type-desc">{t.description}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 日期选择 */}
                <div className="ticket-field">
                  <label>游览日期</label>
                  <input
                    type="date"
                    value={visitDate}
                    onChange={e => setVisitDate(e.target.value)}
                    className="ticket-date-input"
                    min={new Date().toISOString().slice(0, 10)}
                  />
                </div>

                {/* 数量 */}
                <div className="ticket-field">
                  <label>购买数量</label>
                  <div className="ticket-qty">
                    <button onClick={() => setTicketQty(Math.max(1, ticketQty - 1))}>−</button>
                    <span>{ticketQty}</span>
                    <button onClick={() => setTicketQty(Math.min(10, ticketQty + 1))}>+</button>
                  </div>
                </div>

                {/* 合计 & 提交 */}
                {selectedTicket && (
                  <div className="ticket-total">
                    <span>合计</span>
                    <strong>¥{(selectedTicket.price * ticketQty).toFixed(2)}</strong>
                  </div>
                )}

                <button
                  className="ticket-submit"
                  onClick={handleBookTicket}
                  disabled={bookingLoading}
                >
                  {bookingLoading ? '提交中...' : '立即预订'}
                </button>

                {/* 预订确认弹窗 */}
                {bookingConfirm?.show && (
                  <div className="modal-overlay" onClick={cancelConfirmBooking}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                      <h3>确认订单</h3>
                      <div className="confirm-order-detail">
                        <div className="confirm-row"><span>票种</span><span>{bookingConfirm.ticketName}</span></div>
                        <div className="confirm-row"><span>游览日期</span><span>{bookingConfirm.date}</span></div>
                        <div className="confirm-row"><span>数量</span><span>{bookingConfirm.qty} 张</span></div>
                        <div className="confirm-row confirm-total"><span>合计</span><span>¥{bookingConfirm.total}</span></div>
                      </div>
                      <div className="modal-actions">
                        <button className="modal-btn modal-btn-secondary" onClick={cancelConfirmBooking}>取消</button>
                        <button className="modal-btn modal-btn-primary" onClick={confirmBooking}>确认下单</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 右侧客流热力图 — 整月日历（GitHub 贡献图风格） */}
              <div className="ticket-heatmap">
                <div className="ticket-heatmap-title">预约热度</div>
                <div className="ticket-heatmap-sub">查看整月预约打卡热度分布</div>

                {/* 统计概览 */}
                <div className="heatmap-stats">
                  <div className="heatmap-stat-card">
                    <span className="heatmap-stat-val">{heatmapStats.totalReservations}</span>
                    <span className="heatmap-stat-label">本月预约</span>
                  </div>
                  <div className="heatmap-stat-card">
                    <span className="heatmap-stat-val">{heatmapStats.peakCount}</span>
                    <span className="heatmap-stat-label">峰值次数</span>
                  </div>
                  <div className="heatmap-stat-card">
                    <span className="heatmap-stat-val heatmap-stat-date">{heatmapStats.peakDay ? heatmapStats.peakDay.slice(5) : '-'}</span>
                    <span className="heatmap-stat-label">最热日期</span>
                  </div>
                </div>

                {/* 月份切换 */}
                <div className="heatmap-month-nav">
                  <button
                    className="heatmap-nav-btn"
                    onClick={() => {
                      let m = heatmapMonth - 1, y = heatmapYear
                      if (m < 1) { m = 12; y-- }
                      setHeatmapMonth(m); setHeatmapYear(y)
                    }}
                  >‹ 上月</button>
                  <span className="heatmap-month-text">{heatmapYear}年{String(heatmapMonth).padStart(2, '0')}月</span>
                  <button
                    className="heatmap-nav-btn"
                    onClick={() => {
                      let m = heatmapMonth + 1, y = heatmapYear
                      if (m > 12) { m = 1; y++ }
                      setHeatmapMonth(m); setHeatmapYear(y)
                    }}
                  >下月 ›</button>
                </div>

                {/* 星期行 */}
                <div className="heatmap-weekdays">
                  {weekDays.map(w => <span key={w} className="heatmap-weekday">{w}</span>)}
                </div>

                {/* 热力图网格 */}
                <div className="heatmap-grid">
                  {heatmapCells.map((cell, idx) => (
                    <span
                      key={idx}
                      className={`heatmap-cell ${cell.isEmpty ? 'empty' : ''}`}
                      style={{ backgroundColor: cell.isEmpty ? 'transparent' : getHeatmapColor(cell.count) }}
                      title={cell.isEmpty ? '' : `${cell.day}日: ${cell.count} 次`}
                    />
                  ))}
                </div>

                {/* 颜色图例 */}
                <div className="heatmap-legend">
                  <span className="heatmap-legend-label">少</span>
                  {['#ebedf0', '#c6e48b', '#7bc96f', '#239a3b', '#196e2b'].map((c, i) => (
                    <span key={i} className="heatmap-legend-swatch" style={{ background: c }} />
                  ))}
                  <span className="heatmap-legend-label">多</span>
                </div>

                <div className="heatmap-tip">
                  <Icon name="lightbulb" size={14} style={{ marginRight: 4 }} /> 颜色越深表示当日预约打卡人数越多，建议错峰出行。
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 购物车 */}
        {tab === 'cart' && (
          <div>
            <h2 className="profile-section-title">购物车</h2>
            {cart.length === 0 ? (
              <div className="profile-cart-empty">购物车是空的</div>
            ) : (
              <div className="profile-cart-list">
                {cart.map(item => (
                  <div key={item.product.id} className="profile-cart-item">
                    <img src={item.product.img} alt={item.product.name} className="profile-cart-img" />
                    <div className="profile-cart-info">
                      <p className="profile-cart-name">{item.product.name}</p>
                      <p className="profile-cart-price">¥{item.product.price}</p>
                    </div>
                    <div className="profile-cart-qty">
                      <button onClick={() => updateQty(item.product.id, Math.max(1, item.qty - 1))}>−</button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateQty(item.product.id, item.qty + 1)}>+</button>
                    </div>
                    <button className="profile-cart-remove" onClick={() => removeFromCart(item.product.id)}><Icon name="x" size={16} /></button>
                  </div>
                ))}
                {cart.length > 0 && (
                  <div className="profile-cart-actions">
                    <div className="profile-cart-total">合计：¥{cartTotal.toFixed(2)}</div>
                    <button className="checkout-btn" onClick={onGoToCheckout}>去结算</button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 个人信息 */}
        {tab === 'info' && (
          <div>
            <h2 className="profile-section-title">个人设置</h2>
            <div className="profile-sub-tabs">
              <button className={`profile-sub-tab ${addrSubTab === 'info' ? 'active' : ''}`} onClick={() => setAddrSubTab('info')}>
                <Icon name="circleUser" size={16} /> 个人信息
              </button>
              <button className={`profile-sub-tab ${addrSubTab === 'address' ? 'active' : ''}`} onClick={() => setAddrSubTab('address')}>
                <Icon name="mapPinCheck" size={16} /> 收货地址
              </button>
            </div>

            {addrSubTab === 'info' && (
              <div className="profile-info-form">
                {[
                  { label: '姓名', val: userName, set: setUserName },
                  { label: '邮箱', val: userEmail, set: setUserEmail },
                  { label: '电话', val: userPhone, set: setUserPhone },
                ].map(f => (
                  <div key={f.label} className="profile-info-field">
                    <label>{f.label}</label>
                    <input value={f.val} onChange={e => f.set(e.target.value)} />
                  </div>
                ))}
                <div className="profile-info-field">
                  <label>简介</label>
                  <textarea value={userBio} onChange={e => setUserBio(e.target.value)} rows={3} />
                </div>
                <button className="profile-save-btn" onClick={handleSave}>
                  {saved ? <><Icon name="check" size={14} /> 已保存</> : '保存修改'}
                </button>
                {saveError && <p className="profile-save-error">{saveError}</p>}
              </div>
            )}

            {addrSubTab === 'address' && (
              <div className="address-section">
                {addrMsg && (
                  <div className={`ticket-msg ${addrMsgOk ? 'ticket-msg-ok' : 'ticket-msg-err'}`}>
                    <Icon name={addrMsgOk ? 'check' : 'x'} size={14} />
                    {addrMsg}
                  </div>
                )}

                {/* 地址列表 */}
                <div className="address-list">
                  {addresses.length === 0 && <div className="order-empty">暂无收货地址</div>}
                  {addresses.map(addr => (
                    <div key={addr.id} className="address-card">
                      <div className="address-card-left">
                        <span className="address-consignee">{addr.name}</span>
                        <span className="address-phone">{addr.phone}</span>
                        {addr.isDefault ? <span className="address-default-tag">默认</span> : null}
                      </div>
                      <p className="address-detail">{[addr.province, addr.city, addr.district].filter(Boolean).join(' ')} {addr.detail}</p>
                      <div className="address-card-actions">
                        <button onClick={() => handleAddrEdit(addr)}>编辑</button>
                        <button onClick={() => handleAddrDelete(addr.id)}>删除</button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 新增/编辑表单 */}
                <div className="address-form-card">
                  <h4 className="address-form-title">{editingAddrId ? '编辑地址' : '添加新地址'}</h4>
                  <div className="address-form">
                    <div className="address-form-grid">
                      <div className="address-field">
                        <label>收件人</label>
                        <input value={addrForm.name} onChange={e => setAddrForm({...addrForm, name: e.target.value})} placeholder="姓名" />
                      </div>
                      <div className="address-field">
                        <label>手机号</label>
                        <input value={addrForm.phone} onChange={e => setAddrForm({...addrForm, phone: e.target.value})} placeholder="11位手机号" />
                      </div>
                    </div>
                    <div className="address-form-grid">
                      <div className="address-field">
                        <label>省</label>
                        <input value={addrForm.province} onChange={e => setAddrForm({...addrForm, province: e.target.value})} placeholder="省份" />
                      </div>
                      <div className="address-field">
                        <label>市</label>
                        <input value={addrForm.city} onChange={e => setAddrForm({...addrForm, city: e.target.value})} placeholder="城市" />
                      </div>
                      <div className="address-field">
                        <label>区</label>
                        <input value={addrForm.district} onChange={e => setAddrForm({...addrForm, district: e.target.value})} placeholder="区/县" />
                      </div>
                    </div>
                    <div className="address-field">
                      <label>详细地址</label>
                      <input value={addrForm.detail} onChange={e => setAddrForm({...addrForm, detail: e.target.value})} placeholder="街道、门牌号等" />
                    </div>
                    <label className="address-default-check">
                      <input type="checkbox" checked={addrForm.isDefault} onChange={e => setAddrForm({...addrForm, isDefault: e.target.checked})} />
                      设为默认地址
                    </label>
                    <div className="address-form-actions">
                      <button className="profile-save-btn" onClick={handleAddrSave} disabled={addrLoading}>
                        {addrLoading ? '保存中...' : (editingAddrId ? '更新地址' : '添加地址')}
                      </button>
                      {editingAddrId && (
                        <button className="address-cancel-btn" onClick={() => { setEditingAddrId(null); setAddrForm({ name: '', phone: '', province: '', city: '', district: '', detail: '', isDefault: false }) }}>
                          取消
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
