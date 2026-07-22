/**
 * 订单确认/结算页 — 文创商品下单
 *
 * 支持两种入口：
 * 1. 「立即购买」—— 只传一个 product
 * 2. 「购物车结算」—— 传 cart 数组
 *
 * 对接 POST /api/order/create/cultural
 */
import { useState, useEffect } from 'react'
import Icon from '../components/Icon.jsx'
import { addressList, orderCreateCultural } from '../api/index.js'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1608756077923-970e2b9f8851?w=400&h=300&fit=crop&auto=format'

export default function CheckoutPage({ user, product, cart, cartTotal, onBack, onOrderSuccess }) {
  // ── 决定下单的商品列表 ──
  const initItems = product
    ? [{ id: product.id, name: product.name, price: product.price, img: product.img, qty: 1 }]
    : (cart || []).map(i => ({
        id: i.product.id,
        name: i.product.name,
        price: i.product.price,
        img: i.product.img,
        qty: i.qty,
      }))

  const [items] = useState(initItems)
  const totalAmount = items.reduce((s, i) => s + i.price * i.qty, 0)

  // ── 地址 ──
  const [addresses, setAddresses] = useState([])
  const [selectedAddrId, setSelectedAddrId] = useState(null)
  const [addrLoading, setAddrLoading] = useState(false)

  // ── 备注 ──
  const [remark, setRemark] = useState('')

  // ── 提交 ──
  const [submitting, setSubmitting] = useState(false)
  const [submitErr, setSubmitErr] = useState('')

  useEffect(() => {
    if (!user?.id) return
    setAddrLoading(true)
    addressList(user.id)
      .then(res => {
        if (res.success && Array.isArray(res.data)) {
          setAddresses(res.data)
          const def = res.data.find(a => a.isDefault)
          if (def) setSelectedAddrId(def.id)
          else if (res.data.length > 0) setSelectedAddrId(res.data[0].id)
        }
      })
      .catch(() => {})
      .finally(() => setAddrLoading(false))
  }, [user?.id])

  const handleSubmit = async () => {
    if (!user?.id) { setSubmitErr('请先登录'); return }
    if (!selectedAddrId) { setSubmitErr('请选择收货地址'); return }

    setSubmitting(true)
    setSubmitErr('')

    try {
      // 依次为每个商品下单（或合并为同一个订单）
      // 后端只支持单个商品下单，所以每个商品单独提交
      const results = []
      for (const item of items) {
        const res = await orderCreateCultural({
          userId: user.id,
          itemId: item.id,
          quantity: item.qty,
          addressId: selectedAddrId,
          remark,
        })
        results.push(res)
      }

      const allOk = results.every(r => r.success)
      if (allOk) {
        onOrderSuccess(items)
      } else {
        const errMsg = results.find(r => !r.success)?.error || '下单失败'
        setSubmitErr(errMsg)
      }
    } catch {
      setSubmitErr('网络错误，请检查后端服务')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="checkout-page">
      <button className="checkout-back" onClick={onBack}>
        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        返回
      </button>

      <h2 className="checkout-title">确认订单</h2>

      {/* 商品列表 */}
      <div className="checkout-section">
        <h3 className="checkout-section-title"><Icon name="shoppingCart" size={16} /> 商品信息</h3>
        <div className="checkout-items">
          {items.map((item, idx) => (
            <div key={idx} className="checkout-item">
              <img src={item.img || FALLBACK_IMG} alt={item.name} className="checkout-item-img" />
              <div className="checkout-item-info">
                <p className="checkout-item-name">{item.name}</p>
                <p className="checkout-item-price">¥{item.price} × {item.qty}</p>
              </div>
              <span className="checkout-item-subtotal">¥{(item.price * item.qty).toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 收货地址 */}
      <div className="checkout-section">
        <h3 className="checkout-section-title"><Icon name="mapPinCheck" size={16} /> 收货地址</h3>
        {addrLoading ? (
          <p className="checkout-loading">加载地址中...</p>
        ) : addresses.length === 0 ? (
          <p className="checkout-empty">暂无收货地址，请先前往个人主页添加</p>
        ) : (
          <div className="checkout-address-list">
            {addresses.map(addr => (
              <div
                key={addr.id}
                className={`checkout-addr-card ${selectedAddrId === addr.id ? 'active' : ''}`}
                onClick={() => setSelectedAddrId(addr.id)}
              >
                <div className="checkout-addr-top">
                  <span className="checkout-addr-name">{addr.name}</span>
                  <span className="checkout-addr-phone">{addr.phone}</span>
                  {addr.isDefault ? <span className="checkout-addr-tag">默认</span> : null}
                </div>
                <p className="checkout-addr-detail">
                  {[addr.province, addr.city, addr.district].filter(Boolean).join(' ')} {addr.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 备注 */}
      <div className="checkout-section">
        <h3 className="checkout-section-title"><Icon name="messageSquare" size={16} /> 订单备注</h3>
        <textarea
          className="checkout-remark"
          value={remark}
          onChange={e => setRemark(e.target.value)}
          placeholder="选填：如有特殊要求请在此备注"
          rows={3}
        />
      </div>

      {/* 底部结算 */}
      <div className="checkout-footer">
        <div className="checkout-total">
          <span>合计：</span>
          <strong>¥{totalAmount.toFixed(2)}</strong>
        </div>
        <button
          className="checkout-submit"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? '提交中...' : '提交订单'}
        </button>
      </div>

      {submitErr && (
        <div className="checkout-err">
          <Icon name="x" size={14} /> {submitErr}
        </div>
      )}
    </div>
  )
}
