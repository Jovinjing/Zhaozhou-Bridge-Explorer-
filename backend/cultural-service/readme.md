# 文创微服务

文创模块的后端微服务，提供文创产品管理、购物车和预约打卡功能。

## 技术栈

- Spring Boot 2.7.x
- Spring Data JPA
- MySQL 8.0
- Lombok

## 功能模块

### 1. 产品管理
- 获取产品列表（支持分页和分类筛选）
- 获取产品详情
- 产品CRUD操作

### 2. 购物车管理
- 添加商品到购物车
- 获取购物车列表
- 更新购物车商品数量
- 删除购物车商品

### 3. 预约打卡
- 创建预约记录
- 获取预约列表
- 取消预约

## API接口文档

### 产品接口

#### 获取产品列表
```
GET /api/cultural/products
参数:
  - page: 页码（默认1）
  - pageSize: 每页数量（默认10）
  - category: 分类（可选）
```

#### 获取产品详情
```
GET /api/cultural/products/{id}
```

### 购物车接口

#### 添加到购物车
```
POST /api/cultural/cart
Body:
{
  "productId": "产品ID",
  "quantity": 数量
}
```

#### 获取购物车列表
```
GET /api/cultural/cart
```

### 预约接口

#### 创建预约
```
POST /api/cultural/reservation
Body:
{
  "productId": "产品ID",
  "date": "预约日期",
  "time": "预约时间",
  "remark": "备注"
}
```

#### 获取预约列表
```
GET /api/cultural/reservation
```

## 数据库设计

### product表（产品表）
- id: 主键
- name: 产品名称
- description: 产品描述
- price: 价格
- category: 分类
- stock: 库存
- image_url: 图片URL
- created_at: 创建时间
- updated_at: 更新时间

### cart表（购物车表）
- id: 主键
- user_id: 用户ID
- product_id: 产品ID
- quantity: 数量
- created_at: 创建时间
- updated_at: 更新时间

### reservation表（预约表）
- id: 主键
- user_id: 用户ID
- product_id: 产品ID
- date: 预约日期
- time: 预约时间
- remark: 备注
- status: 状态（待确认/已确认/已完成/已取消）
- created_at: 创建时间
- updated_at: 更新时间

## 启动说明

1. 配置数据库连接（application.yml）
2. 运行SQL脚本初始化数据库表结构
3. 启动Spring Boot应用

## 测试数据

系统初始化时会自动插入一些赵州桥文创产品的测试数据。
