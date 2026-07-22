import { useState, useRef, useEffect, useCallback } from 'react';
import { createSseConnection } from '../api/ai.js';
import Icon from './Icon.jsx';
import MarkdownRenderer from './MarkdownRenderer.jsx';

/**
 * AI 聊天面板组件
 *
 * 核心功能：
 * 1. SSE 流式接收 AI 回答，逐字渲染到消息列表
 * 2. 构件快捷入口：点击热点自动提问
 * 3. 多轮对话历史管理
 * 4. 工具调用结果展示
 * 5. 语音输入（Speech-to-Text）
 * 6. 语音朗读（Text-to-Speech）
 */
export default function AiChatPanel({ sessionId, initialComponent, componentKey, onComponentClick, user }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const abortRef = useRef(null);
  const listRef = useRef(null);
  const streamingContentRef = useRef('');

  // — 语音状态 —
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [browserSupport, setBrowserSupport] = useState({ stt: false, tts: false });
  const recognitionRef = useRef(null);
  const ttsStoppedRef = useRef(false);

  // 检测浏览器支持
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setBrowserSupport({
      stt: !!SpeechRecognition,
      tts: !!window.speechSynthesis,
    });
  }, []);

  // 自动滚动到底部
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  // 组件卸载时中止 SSE + 清理语音资源
  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current();
        abortRef.current = null;
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
      window.speechSynthesis?.cancel();
    };
  }, []);

  /** 语音朗读最新一条 AI 消息 */
  const speakLastMessage = useCallback(() => {
    if (!ttsEnabled) return;
    // 找到最新的 assistant 消息
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      if (msg.role === 'assistant' && msg.content) {
        // 去掉 Markdown 符号、emoji 和特殊字符，让朗读更顺畅
        const cleanText = msg.content
          .replace(/[*#\[\]()`>|]/g, '')
          .replace(/\n{2,}/g, '\n')
          .trim();
        if (!cleanText) break;

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'zh-CN';
        utterance.rate = 1.1;
        utterance.pitch = 1.0;
        utterance.onend = () => { ttsStoppedRef.current = false; };
        utterance.onerror = () => { ttsStoppedRef.current = false; };
        ttsStoppedRef.current = false;
        window.speechSynthesis.speak(utterance);
        break;
      }
    }
  }, [messages, ttsEnabled]);

  // 当消息更新且有新 AI 回复时自动朗读
  const prevMsgCountRef = useRef(0);
  useEffect(() => {
    if (!ttsEnabled) return;
    if (messages.length > prevMsgCountRef.current && !isStreaming) {
      const last = messages[messages.length - 1];
      if (last?.role === 'assistant' && last.content) {
        speakLastMessage();
      }
    }
    prevMsgCountRef.current = messages.length;
  }, [messages, isStreaming, ttsEnabled, speakLastMessage]);

  /** 语音输入 — 开始录音 */
  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (isListening) {
      // 停止录音
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-CN';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, [isListening]);

  /** 发送问题（通用方法） */
  const sendQuestion = useCallback((text, componentName) => {
    // 先中止任何进行中的 SSE
    if (abortRef.current) {
      abortRef.current();
      abortRef.current = null;
    }

    // 停止当前朗读
    window.speechSynthesis?.cancel();
    ttsStoppedRef.current = true;

    setIsStreaming(true);
    setIsThinking(true);
    streamingContentRef.current = '';

    // 添加用户消息（带稳定 ID，避免用 index 做 key）
    const userMsg = { id: crypto.randomUUID(), role: 'user', content: text, componentName };
    setMessages(prev => [...prev, userMsg]);

    // 创建 AI 消息占位（不包含 toolCalls，该功能已废弃）
    const aiMsg = { id: crypto.randomUUID(), role: 'assistant', content: '' };
    setMessages(prev => [...prev, aiMsg]);

    abortRef.current = createSseConnection(text, componentName, sessionId, {
      onToken: (data) => {
        streamingContentRef.current += data;
        const content = streamingContentRef.current;
        setIsThinking(false);
        setMessages(prev => {
          const idx = prev.length - 1;
          if (idx < 0 || prev[idx].role !== 'assistant') return prev;
          const updated = [...prev];
          updated[idx] = { ...updated[idx], content };
          return updated;
        });
      },
      onDone: () => {
        setIsStreaming(false);
        setIsThinking(false);
        abortRef.current = null;
        streamingContentRef.current = '';
      },
      onError: () => {
        setIsStreaming(false);
        setIsThinking(false);
        abortRef.current = null;
        setMessages(prev => {
          const idx = prev.length - 1;
          if (idx < 0 || prev[idx].role !== 'assistant' || prev[idx].content) return prev;
          const updated = [...prev];
          updated[idx] = { ...updated[idx], content: '抱歉，AI导游服务暂时不可用，请稍后重试。' };
          return updated;
        });
      },
    });
  }, [sessionId]);

  // ★ componentKey 变化 → 中止当前 SSE + 自动发新提问
  useEffect(() => {
    if (initialComponent && componentKey > 0) {
      if (abortRef.current) {
        abortRef.current();
        abortRef.current = null;
      }
      setIsStreaming(false);
      setIsThinking(false);
      setTimeout(() => {
        sendQuestion(`请介绍一下赵州桥的【${initialComponent}】部分`, initialComponent);
      }, 50);
    }
  }, [componentKey]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput('');
    sendQuestion(text);
  };

  const handleQuickQuestion = (component) => {
    onComponentClick?.(component);
    sendQuestion(`请介绍一下赵州桥的【${component.name}】部分`, component.id);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="chat-panel">
      {/* 面板头部 */}
      <div className="chat-header">
        <div className="chat-header-info">
          <span className="chat-avatar"><Icon name="bridge" size={16} /></span>
          <div>
            <div className="chat-title">赵州桥 AI 导游</div>
            <div className="chat-subtitle">
              {isStreaming ? '正在回答...' : '随时向我提问'}
            </div>
          </div>
        </div>
        <div className="chat-header-actions">
          {/* 语音朗读开关 */}
          {browserSupport.tts && (
            <button
              className={`voice-toggle-btn ${ttsEnabled ? 'active' : ''}`}
              onClick={() => setTtsEnabled(v => !v)}
              title={ttsEnabled ? '关闭语音朗读' : '开启语音朗读'}
            >
              <Icon name={ttsEnabled ? 'megaphone' : 'megaphoneOff'} size={18} />
            </button>
          )}
          {isStreaming && (
            <div className="streaming-indicator">
              <span className="dot-pulse" />
            </div>
          )}
        </div>
      </div>

      {/* 消息列表 */}
      <div className="chat-messages" ref={listRef}>
        {messages.length === 0 && !initialComponent && (
          <div className="chat-welcome">
            <div className="welcome-icon"><Icon name="bridge" size={32} /></div>
            <h3>欢迎来到赵州桥</h3>
            <p>我是 AI 导游，可以帮你了解赵州桥的历史、建筑结构和文化价值。</p>
            <div className="welcome-suggestions">
              <button onClick={() => handleQuickQuestion({ id: 'main_arch', name: '主拱' })}>
                <Icon name="wrench" size={14} /> 了解主拱
              </button>
              <button onClick={() => sendQuestion('赵州桥有什么纪念品推荐？')}>
                <Icon name="shoppingCart" size={14} /> 文创推荐
              </button>
              <button onClick={() => sendQuestion('怎么去赵州桥？')}>
                <Icon name="mapPinSearch" size={14} /> 路线规划
              </button>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={msg.id} className={`message ${msg.role}`}>
            <div className="message-avatar">
              {msg.role === 'user'
                ? (user?.avatarUrl
                    ? <img src={user.avatarUrl} alt="" className="chat-user-avatar" referrerPolicy="no-referrer" />
                    : <Icon name="userRound" size={16} />)
                : <Icon name="bridge" size={16} />}
            </div>
            <div className="message-content">
              {msg.componentName && (
                <div className="message-context">查看构件：{msg.componentName}</div>
              )}
              {/* 消息文本（Markdown 渲染） */}
              <div className="message-text">
                {msg.content ? (
                  <div style={{ position: 'relative' }}>
                    <MarkdownRenderer text={msg.content} />
                    {i === messages.length - 1 && isStreaming && (
                      <span className="cursor-blink">|</span>
                    )}
                  </div>
                ) : (
                  i === messages.length - 1 && isStreaming && (
                    <span className="thinking-dots">思考中<span>.</span><span>.</span><span>.</span></span>
                  )
                )}
              </div>
              {/* 朗读当前消息的按钮 */}
              {i === messages.length - 1 && !isStreaming && msg.role === 'assistant' && msg.content && browserSupport.tts && (
                <button
                  className="msg-speak-btn"
                  onClick={() => {
                    window.speechSynthesis.cancel();
                    const utter = new SpeechSynthesisUtterance(
                      msg.content.replace(/[*#\[\]()`>|]/g, '')
                    );
                    utter.lang = 'zh-CN';
                    utter.rate = 1.1;
                    window.speechSynthesis.speak(utter);
                  }}
                  title="朗读此消息"
                >
                  <Icon name="megaphone" size={14} /> 朗读
                </button>
              )}
            </div>
          </div>
        ))}

        {/* 思考状态提示 */}
        {isThinking && (
          <div className="tool-status">
            <span>AI导游正在思考...</span>
          </div>
        )}
      </div>

      {/* 输入区 */}
      <form className="chat-input-area" onSubmit={handleSubmit}>
        {/* 语音输入按钮 */}
        {browserSupport.stt && (
          <button
            type="button"
            className={`voice-input-btn ${isListening ? 'listening' : ''}`}
            onClick={startListening}
            disabled={isStreaming}
            title={isListening ? '点击停止录音' : '语音输入'}
          >
            {isListening ? (
              <svg width="18" height="18" fill="none" stroke="#ffffff" strokeWidth={2} viewBox="0 0 24 24">
                <rect x="6" y="4" width="12" height="16" rx="2" />
              </svg>
            ) : (
              <svg width="18" height="18" fill="#ffffff" viewBox="0 0 24 24">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M9 18.93A7.004 7.004 0 0 1 5 12H3a9 9 0 0 0 8 8.94V23h2v-2.06A9 9 0 0 0 21 12h-2a7.004 7.004 0 0 1-4 6.93V17a3 3 0 0 0-6 0v1.93z" />
              </svg>
            )}
          </button>
        )}
        <input
          type="text"
          className="chat-input"
          placeholder={isStreaming ? 'AI导游正在回答...' : (isListening ? '正在聆听...' : '输入你的问题...')}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isStreaming}
        />
        <button
          type="submit"
          className="chat-send-btn"
          disabled={isStreaming || !input.trim()}
        >
          {isStreaming ? '...' : '发送'}
        </button>
      </form>
    </div>
  );
}

