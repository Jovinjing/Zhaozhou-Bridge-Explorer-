/**
 * 个人中心页 — 接入真实用户数据
 */
import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import { ORDERS, ITINERARY_INIT } from '../constants/bridgeData.js'

const NAV_ITEMS = [
  { key: 'orders', label: '我的订单', icon: 'baggageClaim' },
  { key: 'itinerary', label: '行程规划', icon: 'mapPinCheck' },
  { key: 'cart', label: '购物车', icon: 'shoppingCart' },
  { key: 'info', label: '个人信息', icon: 'circleUser' },
]

export default function ProfilePage({ isLoggedIn, user, tab, setTab, cart, removeFromCart, updateQty, setPage }) {
  const [itinerary] = useState(ITINERARY_INIT)
  const [userName, setUserName] = useState(user?.nickname || user?.username || '张明')
  const [userEmail, setUserEmail] = useState(user?.email || 'zhang@example.com')
  const [userPhone, setUserPhone] = useState(user?.phone || '')
  const [userBio, setUserBio] = useState('热爱历史文化，喜欢探访古迹。')
  const [saved, setSaved] = useState(false)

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

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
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
            <div className="profile-orders">
              {ORDERS.map(o => (
                <div key={o.id} className="profile-order-card">
                  <div className="profile-order-top">
                    <span className="profile-order-id">{o.id}</span>
                    <span className={`profile-order-status ${o.status === '已完成' ? 'done' : o.status === '进行中' ? 'progress' : 'pending'}`}>
                      {o.status}
                    </span>
                  </div>
                  <p className="profile-order-items">{o.items}</p>
                  <div className="profile-order-bottom">
                    <span className="profile-order-date">{o.date}</span>
                    <span className="profile-order-amount">¥{o.amount}</span>
                  </div>
                </div>
              ))}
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
                <div className="profile-cart-total">合计：¥{cartTotal}</div>
              </div>
            )}
          </div>
        )}

        {/* 个人信息 */}
        {tab === 'info' && (
          <div>
            <h2 className="profile-section-title">个人信息</h2>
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
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
