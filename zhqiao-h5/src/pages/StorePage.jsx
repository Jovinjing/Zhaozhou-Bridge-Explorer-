/**
 * 文创商店页 — 真实后端数据
 *
 * 图片加载策略（优先级从高到低）：
 * 1. 后端返回的 imageUrl（非空）
 * 2. 本地 assets/ 真实商品图（按名称关键词匹配）
 * 3. Unsplash 占位图（仅当以上都无匹配时）
 */
import { useState, useEffect } from 'react'
import Icon from '../components/Icon.jsx'
import { productList, culturalInfoList } from '../api/index.js'

const PAGE_SIZE = 8

/**
 * 商品名称 → 本地图片映射
 * 在 productList 获取后自动匹配，确保前端显示赵州桥真实商品图而非 CDN 占位图
 */
const LOCAL_IMAGE_MAP = [
  { keywords: ['冰箱贴', '冰箱'], path: '/assets/赵州桥冰箱贴.jpg' },
  { keywords: ['印章', '李春'], path: '/assets/赵州桥印章2-李春.jpg' },
  { keywords: ['折扇'], path: '/assets/赵州桥文创折扇.jpg' },
  { keywords: ['挂件'], path: '/assets/赵州桥挂件.jpg' },
  { keywords: ['赵州桥志', '图书', '书籍', '书'], path: '/assets/赵州桥志-河北省赵县文物旅游局人民交通出版社.jpg' },
  { keywords: ['梨', '雪梨', '梨文化'], path: '/assets/梨文化-雪梨片.jpg' },
  { keywords: ['雪梨膏'], path: '/assets/梨文化-雪梨膏-赵县古树梨.jpg' },
  { keywords: ['雪梨茶'], path: '/assets/梨文化-雪梨茶.jpg' },
  { keywords: ['榫卯', '长城'], path: '/assets/长城文创-榫卯赵州桥.jpg' },
  { keywords: ['流麻'], path: '/assets/赵州桥流麻冰箱贴.jpg' },
  { keywords: ['李春修建', '修建赵州桥'], path: '/assets/【新华文轩】李春修建赵州桥-猫十三正版书籍.jpg' },
  { keywords: ['梨花', '冰淇淋'], path: '/assets/赵州桥梨花折扇冰淇淋包装图.jpg' },
  { keywords: ['流麻冰箱'], path: '/assets/赵州桥流麻冰箱贴.jpg' },
]

/**
 * 根据商品名称匹配合适的本地图片，未匹配时返回 null
 */
function matchLocalImage(name) {
  if (!name) return null
  for (const entry of LOCAL_IMAGE_MAP) {
    if (entry.keywords.some(kw => name.includes(kw))) {
      return entry.path
    }
  }
  return null
}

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

function InfoCard({ item }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className={`info-card ${expanded ? 'expanded' : ''}`} onClick={() => setExpanded(!expanded)}>
      {item.coverImage && (
        <div className="info-card-img">
          <img src={item.coverImage} alt={item.title} />
        </div>
      )}
      <div className="info-card-body">
        <h3 className="info-card-title">{item.title}</h3>
        {item.summary && <p className="info-card-summary">{item.summary}</p>}
        {expanded && item.content && (
          <div className="info-card-content">{item.content}</div>
        )}
        {item.category && <span className="info-card-cat">{item.category}</span>}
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

  // ── 资讯 ──
  const [storeTab, setStoreTab] = useState('shop') // shop | info
  const [infoList, setInfoList] = useState([])
  const [infoLoading, setInfoLoading] = useState(false)

  useEffect(() => {
    productList(1, 100)
      .then(res => {
        if (res.success && res.data?.content) {
          const fallbackImg = 'https://images.unsplash.com/photo-1608756077923-970e2b9f8851?w=400&h=300&fit=crop&auto=format'
          // 后端 Product → 前端格式
          const list = res.data.content.map(p => ({
            id: p.id,
            name: p.name,
            price: p.price,
            category: p.category,
            stock: p.stock,
            img: p.imageUrl || matchLocalImage(p.name) || fallbackImg,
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

  useEffect(() => {
    setInfoLoading(true)
    culturalInfoList()
      .then(res => {
        if (res.success && Array.isArray(res.data?.content)) {
          setInfoList(res.data.content)
        }
      })
      .catch(() => {})
      .finally(() => setInfoLoading(false))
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
        {/* 商品 / 资讯 Tab */}
        <div className="store-sub-tabs">
          <button
            className={`store-sub-tab ${storeTab === 'shop' ? 'active' : ''}`}
            onClick={() => setStoreTab('shop')}
          >
            <Icon name="shoppingCart" size={16} /> 商品
          </button>
          <button
            className={`store-sub-tab ${storeTab === 'info' ? 'active' : ''}`}
            onClick={() => setStoreTab('info')}
          >
            <Icon name="bookOpen" size={16} /> 文创资讯
          </button>
        </div>

        {storeTab === 'shop' && (
          <>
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
          </>
        )}

        {storeTab === 'info' && (
          <div className="info-list">
            {infoLoading ? (
              <div className="store-empty">加载中...</div>
            ) : infoList.length === 0 ? (
              <div className="store-empty">暂无资讯</div>
            ) : (
              infoList.map(item => (
                <InfoCard key={item.id} item={item} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
