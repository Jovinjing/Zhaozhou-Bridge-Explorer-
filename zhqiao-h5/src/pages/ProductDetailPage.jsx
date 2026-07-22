/**
 * 商品详情页 — 支持后端数据格式
 */
import { useState } from 'react'
import Icon from '../components/Icon.jsx'

export default function ProductDetailPage({ product, onAddToCart, onBuyNow, onBack }) {
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    onAddToCart(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (!product) return null

  return (
    <div className="detail-page">
      <button className="detail-back" onClick={onBack}>
        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        返回商店
      </button>

      <div className="detail-layout">
        <div className="detail-img">
          <img src={product.img} alt={product.name} />
        </div>

        <div className="detail-info">
          <span className="detail-category">{product.category}</span>
          <h1 className="detail-name">{product.name}</h1>
          <div className="detail-price">¥{product.price}</div>
          <p className="detail-desc">{product.desc}</p>

          <div className="detail-qty">
            <span className="detail-qty-label">数量</span>
            <div className="detail-qty-controls">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock || 999, qty + 1))}>+</button>
            </div>
            <span className="detail-stock">库存 {product.stock ?? '--'} 件</span>
          </div>

          <div className="detail-actions">
            <button className="detail-btn-cart" onClick={handleAdd}>
              {added ? <><Icon name="check" size={14} /> 已加入购物车</> : '加入购物车'}
            </button>
            <button className="detail-btn-buy" onClick={() => onBuyNow(product)}>立即购买</button>
          </div>
        </div>
      </div>
    </div>
  )
}
