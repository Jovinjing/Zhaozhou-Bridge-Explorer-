/**
 * 文创商店页 — 真实后端数据
 */
import { useState, useEffect } from 'react'
import Icon from '../components/Icon.jsx'
import { productList } from '../api/index.js'

const PAGE_SIZE = 8

function ProductCard({ product, onAddToCart, onView }) {
  const [added, setAdded] = useState(false)
  const handleAdd = (e) => {
    e.stopPropagation()
    onAddToCart(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }
  return (
    <div className="store-card" onClick={() => onView(product)}>
      <div className="store-card-img">
        <img src={product.img} alt={product.name} />
      </div>
      <div className="store-card-body">
        <h3 className="store-card-name">{product.name}</h3>
        <div className="store-card-footer">
          <span className="store-card-price">¥{product.price}</span>
          <button className={`store-card-btn ${added ? 'added' : ''}`} onClick={handleAdd}>
            {added ? <><Icon name="check" size={14} /> 已加入</> : '加入购物车'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function StorePage({ onAddToCart, onViewProduct }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState(['全部'])
  const [category, setCategory] = useState('全部')
  const [currentPage, setCurrentPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productList(1, 100)
      .then(res => {
        if (res.success && res.data?.content) {
          // 后端 Product → 前端格式
          const list = res.data.content.map(p => ({
            id: p.id,
            name: p.name,
            price: p.price,
            category: p.category,
            stock: p.stock,
            img: p.imageUrl || 'https://images.unsplash.com/photo-1608756077923-970e2b9f8851?w=400&h=300&fit=crop&auto=format',
            desc: p.description || '',
          }))
          setProducts(list)
          // 从数据里提取分类
          const cats = ['全部', ...new Set(list.map(p => p.category).filter(Boolean))]
          setCategories(cats)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = products.filter(p =>
    (category === '全部' || p.category === category) &&
    (search === '' || p.name.includes(search) || (p.desc && p.desc.includes(search)))
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const handleCategory = (cat) => { setCategory(cat); setCurrentPage(1) }

  return (
    <div className="store-page">
      <div className="store-header">
        <div className="store-header-inner">
          <div className="store-header-top">
            <h1 className="store-title">文创商店</h1>
            <span className="store-count">共 {products.length} 件商品</span>
          </div>
          <div className="store-search">
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1) }}
              placeholder="搜索商品名称..."
              className="store-search-input"
            />
            <button className="store-search-btn">搜索</button>
          </div>
        </div>
      </div>

      <div className="store-body">
        <div className="store-categories">
          {categories.map(cat => (
            <button
              key={cat}
              className={`store-cat-btn ${category === cat ? 'active' : ''}`}
              onClick={() => handleCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="store-empty">加载中...</div>
        ) : paged.length > 0 ? (
          <div className="store-grid">
            {paged.map(p => (
              <ProductCard key={p.id} product={p} onAddToCart={onAddToCart} onView={onViewProduct} />
            ))}
          </div>
        ) : (
          <div className="store-empty">未找到相关商品</div>
        )}

        {totalPages > 1 && (
          <div className="store-pagination">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              className="store-page-btn"
            >
              上一页
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                className={`store-page-num ${currentPage === i + 1 ? 'active' : ''}`}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              className="store-page-btn"
            >
              下一页
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
