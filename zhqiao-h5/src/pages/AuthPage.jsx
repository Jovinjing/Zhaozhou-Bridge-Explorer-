/**
 * 登录/注册页 — 左右双栏设计
 *
 * 左侧：赵州桥海报背景 + 底部文案+轮播点
 * 右侧：登录表单为主，右上角折页角一键切换注册
 */
import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import { userLogin, userRegister } from '../api/index.js'

export default function AuthPage({ onLogin }) {
  const [showRegister, setShowRegister] = useState(false)
  const [loginUsername, setLoginUsername] = useState('')
  const [loginPwd, setLoginPwd] = useState('')
  const [regName, setRegName] = useState('')
  const [regUsername, setRegUsername] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPwd, setRegPwd] = useState('')
  const [regPwd2, setRegPwd2] = useState('')
  const [regDone, setRegDone] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  /** 第三功能或未实现按钮的点击反馈 */
  const handleNotImplemented = (msg) => {
    setError(msg || '功能开发中，敬请期待')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!loginUsername || !loginPwd) return
    setError('')
    setLoading(true)
    try {
      const res = await userLogin(loginUsername, loginPwd)
      if (res.success) {
        onLogin(res.data) // 传递完整用户对象
      } else {
        setError(res.message || '登录失败')
      }
    } catch (err) {
      setError('网络错误，请检查后端服务')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (!regUsername || !regPwd) return
    if (regPwd !== regPwd2) { setError('两次密码不一致'); return }
    setError('')
    setLoading(true)
    try {
      const res = await userRegister(regUsername, regPwd, regName || regUsername, regEmail)
      if (res.success) {
        setRegDone(true)
        setTimeout(() => onLogin(res.data), 1200)
      } else {
        setError(res.message || '注册失败')
      }
    } catch (err) {
      setError('网络错误，请检查后端服务')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* ===== 左侧：视觉展示区 ===== */}
        <div className="auth-left">
          <div className="auth-left-bg" />
          <div className="auth-left-overlay" />
          <div className="auth-left-content">
            <div className="auth-left-text">
              <p className="auth-left-slogan">千年赵州桥 · 科普新体验</p>
              <p className="auth-left-sub">AI 导游带你穿越 1400 年</p>
            </div>
            <div className="auth-left-dots">
              <span className="auth-dot active" />
              <span className="auth-dot" />
              <span className="auth-dot" />
            </div>
          </div>
        </div>

        {/* ===== 右侧：表单功能区 ===== */}
        <div className="auth-right">
          {/* 右上角折页角 — 二维码半角效果 */}
          <button
            className={`auth-corner-fold ${showRegister ? 'folded' : ''}`}
            onClick={() => { setShowRegister(v => !v); setError('') }}
            title={showRegister ? '返回登录' : '注册'}
          >
            <Icon name="qrcode" size={22} />
            <span>{showRegister ? '' : ''}</span>
          </button>

          {error && <div className="auth-error-msg">{error}</div>}

          {/* 登录表单 */}
          {!showRegister && (
            <div className="auth-form-container">
              <div className="auth-brand-section">
                <div className="auth-brand-logo">
                  <Icon name="bridge" size={28} />
                </div>
                <h1 className="auth-brand-title">ZhaoZhouBridge</h1>
                <p className="auth-brand-welcome">Welcome to ZhaoZhouBridge</p>
              </div>

              <form onSubmit={handleLogin} className="auth-form">
                <div className="auth-field">
                  <label>账号 / Username</label>
                  <input
                    type="text"
                    value={loginUsername}
                    onChange={e => setLoginUsername(e.target.value)}
                    placeholder="用户名或邮箱"
                  />
                </div>
                <div className="auth-field">
                  <label>密码 / Password</label>
                  <input
                    type="password"
                    value={loginPwd}
                    onChange={e => setLoginPwd(e.target.value)}
                    placeholder="请输入密码"
                  />
                </div>
                <div className="auth-forgot">
                  <button type="button" className="auth-link-btn" onClick={() => handleNotImplemented('忘记密码功能开发中，请联系管理员')}>忘记密码 ?</button>
                </div>
                <button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? '登录中...' : 'Sign in'}
                </button>
              </form>

              <div className="auth-divider">
                <span>or</span>
              </div>

              <div className="auth-social">
                <button className="auth-social-btn auth-social-qq" title="QQ 登录" onClick={() => handleNotImplemented('QQ 登录功能开发中')}>
                  <Icon name="qq" size={20} />
                </button>
                <button className="auth-social-btn auth-social-wechat" title="微信登录" onClick={() => handleNotImplemented('微信登录功能开发中')}>
                  <Icon name="wechat" size={20} />
                </button>
              </div>
            </div>
          )}

          {/* 注册表单 */}
          {showRegister && (
            <div className="auth-form-container">
              <div className="auth-brand-section">
                <div className="auth-brand-logo">
                  <Icon name="bridge" size={28} />
                </div>
                <h1 className="auth-brand-title">Create Account</h1>
                <p className="auth-brand-welcome">加入赵州桥科普社区</p>
              </div>

              {regDone ? (
                <div className="auth-reg-success">
                  <div className="auth-reg-check"><Icon name="check" size={24} /></div>
                  <p>注册成功，正在跳转...</p>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="auth-form">
                  {[
                    { label: '昵称', val: regName, set: setRegName, type: 'text', ph: '您的昵称' },
                    { label: '账号', val: regUsername, set: setRegUsername, type: 'text', ph: '登录用账号' },
                    { label: '电子邮箱', val: regEmail, set: setRegEmail, type: 'email', ph: 'your@email.com' },
                    { label: '密码', val: regPwd, set: setRegPwd, type: 'password', ph: '设置密码' },
                    { label: '确认密码', val: regPwd2, set: setRegPwd2, type: 'password', ph: '再次输入密码' },
                  ].map(f => (
                    <div key={f.label} className="auth-field">
                      <label>{f.label}</label>
                      <input type={f.type} value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.ph} />
                    </div>
                  ))}
                  <button type="submit" className="auth-submit" disabled={loading}>
                    {loading ? '注册中...' : '创建账号'}
                  </button>
                </form>
              )}

              <div className="auth-divider">
                <span>or</span>
              </div>

              <div className="auth-social">
                <button className="auth-social-btn auth-social-qq" title="QQ 快捷注册" onClick={() => handleNotImplemented('QQ 快捷注册功能开发中')}>
                  <Icon name="qq" size={20} />
                </button>
                <button className="auth-social-btn auth-social-wechat" title="微信快捷注册" onClick={() => handleNotImplemented('微信快捷注册功能开发中')}>
                  <Icon name="wechat" size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
