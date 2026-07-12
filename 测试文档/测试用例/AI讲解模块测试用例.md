# AI 讲解模块测试用例

> 模块：ai-guide-backend（端口 8080）
> 网关路由：/ai/api/ai/**
> 测试方法：场景法（业务流程）、错误推测法

---

## 一、AI 讲解

### UC-AI-EXP-001：首次讲解（仅传构件名称）
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-EXP-001 |
| **模块** | AI 讲解 |
| **优先级** | P0 |
| **设计方法** | 场景法（快乐路径） |
| **前置条件** | AI 服务正常，API Key 有效 |
| **测试步骤** | POST /api/ai/explain {componentName:"主拱", question:"", sessionId:""} |
| **预期结果** | success=true，content 含赵州桥主拱讲解，sessionId 不为空，componentName="主拱" |

### UC-AI-EXP-002：多轮对话（追问）
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-EXP-002 |
| **模块** | AI 讲解 |
| **优先级** | P0 |
| **设计方法** | 场景法（多轮对话） |
| **前置条件** | 已有有效 sessionId |
| **测试步骤** | 1. 发起首次讲解（获得 sessionId）<br>2. POST /api/ai/explain {question:"主拱为什么能承重？", sessionId:"上一步的sessionId"} |
| **预期结果** | 第二次请求 success=true，继续回答且上下文连续 |

### UC-AI-EXP-003：切换讲解构件
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-EXP-003 |
| **模块** | AI 讲解 |
| **优先级** | P1 |
| **设计方法** | 场景法（话题切换） |
| **测试步骤** | 1. 讲解"主拱"<br>2. 切换"栏板" POST /api/ai/explain {componentName:"栏板", sessionId:"原sessionId"} |
| **预期结果** | 成功讲解栏板内容 |

### UC-AI-EXP-004：不传构件名称和问题
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-EXP-004 |
| **模块** | AI 讲解 |
| **优先级** | P2 |
| **设计方法** | 边界值（空参数） |
| **测试步骤** | POST /api/ai/explain {} |
| **预期结果** | success=false，提示"请提供构件名称或提问内容" |

### UC-AI-EXP-005：不存在的构件名称
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-EXP-005 |
| **模块** | AI 讲解 |
| **优先级** | P2 |
| **设计方法** | 错误推测法 |
| **测试步骤** | POST /api/ai/explain {componentName:"不存在的构件"} |
| **预期结果** | success=true，但 AI 会告知没有该构件的信息 |

### UC-AI-EXP-006：无效 sessionId 追问
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-EXP-006 |
| **模块** | AI 讲解 |
| **优先级** | P2 |
| **设计方法** | 边界值 |
| **测试步骤** | POST /api/ai/explain {question:"继续讲", sessionId:"invalid-session"} |
| **预期结果** | success=true，作为新会话处理（无历史上下文） |

### UC-AI-EXP-007：AI 服务超时
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-EXP-007 |
| **模块** | AI 讲解 |
| **优先级** | P1 |
| **设计方法** | 异常场景 |
| **前置条件** | AI 模型响应超时（通过网络延迟模拟） |
| **测试步骤** | POST /api/ai/explain {componentName:"主拱"}（在弱网环境下） |
| **预期结果** | success=false，提示"AI讲解服务异常"（应用层超时降级） |

### UC-AI-EXP-008：响应时间验证
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-EXP-008 |
| **模块** | AI 讲解 |
| **优先级** | P3 |
| **测试步骤** | POST /api/ai/explain {componentName:"主拱"}，记录响应时间 |
| **预期结果** | 响应时间在合理范围内（建议 < 30s，取决于模型） |

---

## 二、会话管理

### UC-AI-SESS-001：清除会话
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-SESS-001 |
| **模块** | 会话管理 |
| **优先级** | P1 |
| **测试步骤** | 1. 创建对话并获得 sessionId<br>2. DELETE /api/ai/session/{sessionId} |
| **预期结果** | 返回 success=true，提示"会话已清除" |

### UC-AI-SESS-002：清除不存在的会话
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-SESS-002 |
| **模块** | 会话管理 |
| **优先级** | P3 |
| **测试步骤** | DELETE /api/ai/session/nonexistent-session-id |
| **预期结果** | success=true（幂等操作） |

---

## 三、健康检查

### UC-AI-HLTH-001：健康检查通过网关
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-HLTH-001 |
| **模块** | 健康检查 |
| **优先级** | P1 |
| **测试步骤** | GET /ai/api/ai/health（通过网关） |
| **预期结果** | 200，返回 "OK" |

### UC-AI-HLTH-002：健康检查直连
| 字段 | 内容 |
|------|------|
| **编号** | UC-AI-HLTH-002 |
| **模块** | 健康检查 |
| **优先级** | P2 |
| **测试步骤** | GET http://localhost:8080/api/ai/health（直连） |
| **预期结果** | 200，返回 "OK" |
