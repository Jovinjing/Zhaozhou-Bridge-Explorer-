/**
 * 赵州桥 H5 前端 — AI 后端 API 封装层
 *
 * 提供 SSE 流式聊天接口的 JavaScript 封装
 */
import config from '../config.js';

const BASE = config.API_BASE;

/**
 * 创建 SSE 连接，消费 AI 导游的流式回答
 *
 * @param {string}  question      用户问题
 * @param {string}  componentName 可选的构件名称
 * @param {string}  sessionId     会话 ID
 * @param {object}  callbacks
 * @param {function} callbacks.onToolStart  - AI 开始思考
 * @param {function} callbacks.onToolResult - 工具调用结果
 * @param {function} callbacks.onToken      - 收到文本片段
 * @param {function} callbacks.onDone       - 流结束
 * @param {function} callbacks.onError      - 出错
 * @returns {function} abort — 调用可中断连接
 */
export function createSseConnection(question, componentName, sessionId, callbacks) {
  const params = new URLSearchParams();
  params.set('question', question);
  params.set('sessionId', sessionId);
  if (componentName) params.set('componentName', componentName);

  const url = `${BASE}/api/ai/explain/stream?${params.toString()}`;
  const eventSource = new EventSource(url);
  let doneReceived = false;
  let aborted = false;

  // 统一资源清理
  function cleanup() {
    eventSource.close();
  }

  eventSource.addEventListener('tool_start', (e) => {
    if (doneReceived || aborted) return;
    try {
      const data = JSON.parse(e.data);
      callbacks.onToolStart?.(data);
    } catch { /* ignore parse error */ }
  });

  eventSource.addEventListener('tool_result', (e) => {
    if (doneReceived || aborted) return;
    try {
      const data = JSON.parse(e.data);
      callbacks.onToolResult?.(data);
    } catch { /* ignore parse error */ }
  });

  eventSource.addEventListener('token', (e) => {
    if (doneReceived || aborted) return;
    callbacks.onToken?.(e.data);
  });

  eventSource.addEventListener('done', () => {
    if (doneReceived || aborted) return;
    doneReceived = true;
    cleanup();
    callbacks.onDone?.();
  });

  eventSource.addEventListener('error', (e) => {
    if (doneReceived || aborted) return;
    doneReceived = true;
    cleanup();
    callbacks.onError?.(e);
  });

  // 返回 abort 函数
  return () => {
    if (doneReceived || aborted) return;
    aborted = true;
    cleanup();
  };
}

/**
 * 非流式 Agent 调用（备用）
 */
export async function callAgent(message, sessionId) {
  const resp = await fetch(`${BASE}/api/ai/agent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId }),
  });
  if (!resp.ok) throw new Error(`Agent API error: ${resp.status}`);
  return resp.json();
}

/**
 * 健康检查
 */
export async function checkHealth() {
  try {
    const resp = await fetch(`${BASE}/api/ai/health`);
    return resp.ok;
  } catch {
    return false;
  }
}
