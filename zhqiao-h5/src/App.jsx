import { useState, useCallback } from 'react'
import HomePage from './pages/HomePage.jsx'
import AiPanoramaPage from './pages/AiPanoramaPage.jsx'
import StorePage from './pages/StorePage.jsx'
import ProductDetailPage from './pages/ProductDetailPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import Icon from './components/Icon.jsx'
import './App.css'

export default function App() {
  const [sessionId] = useState(() => crypto.randomUUID())
  const [page, setPage] = useState('home')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null) // 登录用户完整对象
  const [profileTab, setProfileTab] = useState('orders')
  const [cart, setCart] = useState([])
  const [viewProduct, setViewProduct] = useState(null)

  const handleLogin = useCallback((userData) => {
    setIsLoggedIn(true);
    setUser(userData);
    setPage('home')
  }, [])

  const handleAddToCart = useCallback((product, qty = 1) => {
    setCart(prev => {
      const exist = prev.find(i => i.product.id === product.id)
      if (exist) {
        return prev.map(i =>
          i.product.id === product.id ? { ...i, qty: i.qty + qty } : i
        )
      }
      return [...prev, { product, qty }]
    })
  }, [])

  const handleRemoveFromCart = useCallback((productId) => {
    setCart(prev => prev.filter(i => i.product.id !== productId))
  }, [])

  const handleUpdateQty = useCallback((productId, qty) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(i => i.product.id !== productId))
      return
    }
    setCart(prev => prev.map(i =>
      i.product.id === productId ? { ...i, qty } : i
    ))
  }, [])

  const handleViewProduct = useCallback((product) => {
    setViewProduct(product)
    setPage('product')
  }, [])

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)

  const navigate = useCallback((p) => {
    setPage(p)
  }, [])

  /** 顶部导航栏 */
  const Navbar = () => (
    <nav className="navbar">
      <div className="navbar-left">
        <button className={`navbar-link ${page === 'ai' ? 'active' : ''}`} onClick={() => navigate('ai')}>
          AI 科普
        </button>
        <button className={`navbar-link ${page === 'store' ? 'active' : ''}`} onClick={() => navigate('store')}>
          文创商店
        </button>
      </div>

      <button className="navbar-brand" onClick={() => navigate('home')}>
        赵州桥
      </button>

      <div className="navbar-right">
        {isLoggedIn ? (
          <>
            <button className={`navbar-link ${page === 'profile' ? 'active' : ''}`} onClick={() => { setProfileTab('orders'); navigate('profile') }}>
              个人主页
            </button>
            <button className="navbar-icon-btn" onClick={() => { setProfileTab('cart'); navigate('profile') }} aria-label="购物车">
              <Icon name="shoppingCart" size={18} />
              {cartCount > 0 && <span className="navbar-cart-badge">{cartCount > 9 ? '9+' : cartCount}</span>}
            </button>
            <button className="navbar-link" onClick={() => { setIsLoggedIn(false); setUser(null) }}>
              退出
            </button>
          </>
        ) : (
          <>
            <button className={`navbar-link ${page === 'profile' ? 'active' : ''}`} onClick={() => navigate('profile')}>
              个人主页
            </button>
            <button className="navbar-link" onClick={() => navigate('auth')}>
              登录
            </button>
          </>
        )}
      </div>
    </nav>
  )

  /** 页脚 */
  const Footer = () => (
    <footer className="app-footer">
      <span>赵州桥科普 · AI 导游 v3.0</span>
      <span className="footer-sep">|</span>
      <span>LangChain4j + DeepSeek</span>
      <span className="footer-sep">|</span>
      <a href="https://github.com/Jovinjing/Zhaozhou-Bridge-Explorer-" target="_blank" rel="noopener noreferrer">GitHub</a>
    </footer>
  )

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage setPage={navigate} />
      case 'ai':
        return <AiPanoramaPage sessionId={sessionId} />
      case 'store':
        return (
          <StorePage
            onAddToCart={handleAddToCart}
            onViewProduct={handleViewProduct}
          />
        )
      case 'product':
        return (
          <ProductDetailPage
            product={viewProduct}
            onAddToCart={handleAddToCart}
            onBack={() => setPage('store')}
          />
        )
      case 'auth':
        return <AuthPage onLogin={handleLogin} />
      case 'profile':
        return (
          <ProfilePage
            isLoggedIn={isLoggedIn}
            user={user}
            tab={profileTab}
            setTab={setProfileTab}
            cart={cart}
            removeFromCart={handleRemoveFromCart}
            updateQty={handleUpdateQty}
            setPage={navigate}
          />
        )
      default:
        return <HomePage setPage={navigate} />
    }
  }

  const isFullPage = ['home', 'store', 'product', 'auth', 'profile'].includes(page)
  const isAiPage = page === 'ai'

  return (
    <div className={`app ${isFullPage ? 'app-full' : ''}`}>
      <Navbar />
      {isAiPage ? (
        // AI 页使用独立布局（全景 + 聊天），Navbar 在内层
        <AiPanoramaPage sessionId={sessionId} />
      ) : (
        <main className={`app-main ${isFullPage ? 'app-main-full' : ''}`}>
          {renderPage()}
        </main>
      )}
      <Footer />
    </div>
  )
}
