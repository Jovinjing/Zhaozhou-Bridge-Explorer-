# 赵州桥科普微信小程序 🏗️

> 结合 AI 大模型提供沉浸式文物科普体验的微信小程序

![小程序图标](demo1/miniprogram-1/assets/icons/ai-fab-icon.png)

## 📋 项目简介

本项目是一个以 **赵州桥** 为主题的科普教育微信小程序，结合 AI 大模型（LangChain4j）实现智能讲解、多轮对话功能。同时集成文创商品在线购买、门票预约、热力图统计等业务模块，通过 Spring Cloud 微服务架构提供完整的后端支持。

### 核心功能

- 🤖 **AI 智能讲解** — 基于 LangChain4j + 大语言模型，支持多轮对话，可对赵州桥各构件（主拱、腹拱、栏板等）进行深度科普讲解
- 🏛️ **全景展示** — 赵州桥全景图展示与构件详情浏览
- 🛍️ **文创商店** — 文创产品浏览、购物车、下单购买
- 🎫 **门票预约** — 在线购票、库存查看、预约热力图统计
- 👤 **个人中心** — 用户注册/登录（账号+微信快捷登录）、地址管理、订单管理

---

## 🏗️ 技术栈

### 前端 — 微信小程序

| 技术 | 说明 |
|------|------|
| 原生微信小程序 | WXML + WXSS + JavaScript |
| 分包加载 | 按功能分包（panorama / cultural / user） |
| 自定义导航 | 无原生 tabBar，使用自定义底部导航 |

### 后端 — Spring Cloud 微服务架构

| 服务 | 端口 | 技术栈 | 说明 |
|:----|:----:|:-------|:-----|
| **Eureka Server** | 7000 | Spring Cloud Hoxton.SR9 | 服务注册与发现中心 |
| **Zuul Gateway** | 8000 | Zuul + Hystrix + Ratelimit | API 网关（统一入口、限流、熔断、负载均衡） |
| **AI 讲解服务** | 8080 | Spring Boot 3.2.5 + LangChain4j + Java 17 | 大模型驱动的 AI 科普讲解 |
| **文创服务** | 7004 | Spring Boot 2.3.7 + JPA + MySQL + Java 8 | 文创产品、购物车、预约打卡 |
| **商品服务** | 7001 | Spring Boot 2.3.7 + JPA + MySQL + Java 8 | 门票虚拟商品管理 |
| **订单服务** | 7002 | Spring Boot 2.3.7 + Feign + Hystrix + JPA + MySQL | 订单创建/支付/退款，Feign 调用商品/文创/用户服务 |
| **用户服务** | 7005 | Spring Boot 2.3.7 + JPA + MySQL + Java 8 | 用户信息、地址管理、登录注册 |
| **Config Server** | 7030 | Spring Cloud Config | 配置中心（native 模式） |
| **Config Client** | — | Spring Cloud Config Client | 配置客户端示例 |

### 中间件与工具

| 组件 | 说明 |
|:----|:------|
| **MySQL 8.0** | 数据库（库名 `zhaozhou_cultural`） |
| **Redis 7.0** | 缓存支持 |
| **Ribbon** | 负载均衡（集成于 Zuul 路由转发） |
| **Hystrix** | 服务熔断与降级（Zuul 层 + order Feign 调用） |
| **Feign** | 声明式服务间调用 |
| **Python 脚本** | 数据库管理（`scripts/db_crud/`） |

---

## 📁 项目结构

```
demo1/
├── 文创产品/                     # 文创产品设计素材
├── backend/                     # 🖥️ 后端微服务
│   ├── ai-guide-backend/        # 🤖 AI 讲解服务
│   ├── cultural-service/        # 🏺 文创微服务
│   ├── eureka-server/           # 🔄 服务注册中心
│   ├── zuul/                    # 🚪 API 网关
│   ├── goods/                   # 📦 商品微服务（门票）
│   ├── order/                   # 📋 订单微服务
│   ├── config-server/           # ⚙️ 配置中心
│   ├── config-client/           # 🔌 配置客户端
│   ├── postman/                 # Postman 测试集合
│   ├── test-reports/            # 测试报告
│   ├── uploads/                 # 用户头像上传目录

├── miniprogram-1/               # 📱 微信小程序前端
│   ├── app.js / app.json / app.wxss
│   ├── pages/index/             # 🏠 首页（全景 + AI 讲解）
│   ├── packages/
│   │   ├── panorama/            # 🌐 全景图子包
│   │   ├── cultural/            # 🛍️ 文创子包
│   │   └── user/                # 👤 用户中心子包
│   ├── utils/                   # 工具与服务封装
│   │   ├── aiservice.js         # AI 讲解服务 API
│   │   ├── culturalservice.js   # 文创服务 API
│   │   ├── goodsservice.js      # 商品服务 API
│   │   ├── orderservice.js      # 订单服务 API
│   │   ├── authservice.js       # 认证服务 API
│   │   └── util.js              # 通用工具函数
│   └── assets/                  # 图标、图片、科普素材
└── scripts/db_crud/             # 🗄️ 数据库管理 Python 脚本
```

---

## 🚀 快速启动

### 前置要求

- JDK 8 / 17（AI 服务需要 Java 17）
- Maven 3.6+
- Node.js（用于 Newman 测试）
- MySQL 8.0（创建数据库 `zhaozhou_cultural`）
- Redis 7.0
- Python 3.x（数据库管理脚本）

### 启动顺序

严格按照以下顺序启动服务：

```bash
# 1. 启动 MySQL 和 Redis

# 2. 初始化数据库
将zhaozhou_cultural.sql存入Mysql

# 3. 启动 Eureka 注册中心（端口 7000）
cd demo1/backend/eureka-server/eureka-serverMysql
mvn spring-boot:run

# 4. 启动 Config Server（端口 7030）
cd demo1/backend/config-server/config-server
mvn spring-boot:run

# 5. 启动业务微服务（顺序不限）
cd demo1/backend/goods/goods && mvn spring-boot:run          # 7001
cd demo1/backend/order/order && mvn spring-boot:run          # 7002
cd demo1/backend/cultural-service && mvn spring-boot:run     # 7004
cd demo1/backend/user-service && mvn spring-boot:run         # 7005

# 6. 启动 AI 讲解服务（端口 8080，需 Java 17）
cd demo1/backend/ai-guide-backend && mvn spring-boot:run

# 7. 启动 Zuul 网关（端口 8000）
cd demo1/backend/zuul && mvn spring-boot:run

# 8. 打开微信开发者工具，导入 demo1/miniprogram-1/
```

### 内网穿透（真机调试）

| 服务 | 内网穿透地址 | 说明 |
|:----|:------------|:-----|
| Zuul 网关 | `https://vbrt5eemmz6k.ngrok.xiaomiqiu123.top` | 统一入口 |
| 文创服务 | `https://v1jbfh4ozgcw.ngrok.xiaomiqiu123.top` | 直连（静态资源） |

---

## 🌐 API 网关路由

| 路由前缀 | 目标服务 | 说明 |
|:---------|:---------|:-----|
| `/ai/**` | ai-guide-backend (8080) | AI 讲解服务 |
| `/goods-service/**` | goods (7001) | 商品服务 |
| `/order-service/**` | order (7002) | 订单服务 |
| `/cultural-service/**` | cultural-service (7004) | 文创服务 |
| `/user-service/**` | user-service (7005) | 用户服务 |
| `/assets/**` | cultural-service (7004) | 静态资源（不剥前缀） |

---

## 📊 数据库

数据库 `zhaozhou_cultural` 包含以下核心表：

| 表名 | 说明 |
|:----|:------|
| `user` | 用户信息（账号/微信登录） |
| `address` | 收货地址 |
| `cultural_product` | 文创产品 |
| `cart` | 购物车 |
| `reservation` | 预约打卡记录 |
| `ticket` | 门票（含有效期） |
| `ticket_heatmap` | 门票热力图统计 |
| `orders` | 订单 |
| `cultural_info` | 文创信息 |

使用 Python 脚本管理：

```bash
cd demo1/scripts/db_crud
pip install pymysql
python main.py              # 交互式菜单
python main.py --all        # 查看所有表数据
```

---

## 🧪 测试

### 后端测试

```bash
# 使用 Newman 运行 Postman 测试集合
cd demo1/backend
npm install -g newman newman-reporter-htmlextra
newman run postman/zhaozhou-microservice-tests.json \
  -r htmlextra --reporter-htmlextra-export test-reports/newman-report.html
```



### 冒烟测试

```bash
cd demo1/backend
smoke-test.bat
```


---

## 🤝 贡献指南

1. 编码规范请参考 [AGENTS.md](demo1/AGENTS.md) 中的约定
2. 后端 API 响应格式需保持一致
3. 敏感信息（API Key、数据库密码）必须使用环境变量，禁止硬编码
4. 提交前请确保通过冒烟测试

---

## 📜 版权说明

本项目中的赵州桥相关文本素材来源于小学语文课文及公开资料，仅用于科普教育目的。

赵州桥（安济桥）位于河北省赵县，由隋朝工匠李春设计建造，是全国重点文物保护单位，1991 年被美国土木工程师学会选为"国际土木工程里程碑"。
