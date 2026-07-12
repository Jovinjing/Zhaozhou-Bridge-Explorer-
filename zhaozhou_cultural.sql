/*
 Navicat Premium Data Transfer

 Source Server         : benji
 Source Server Type    : MySQL
 Source Server Version : 80034
 Source Host           : localhost:3306
 Source Schema         : zhaozhou_cultural

 Target Server Type    : MySQL
 Target Server Version : 80034
 File Encoding         : 65001

 Date: 23/06/2026 17:38:15
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for address
-- ----------------------------
DROP TABLE IF EXISTS `address`;
CREATE TABLE `address`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '地址ID',
  `user_id` int NOT NULL COMMENT '用户ID',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '收件人姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '收件人电话',
  `province` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '省份',
  `city` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '城市',
  `district` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '区/县',
  `detail` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '详细地址',
  `is_default` tinyint(1) NULL DEFAULT 0 COMMENT '是否默认地址',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 14 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '地址表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of address
-- ----------------------------
INSERT INTO `address` VALUES (8, 1, '张三', '13800138000', '河北省', '石家庄市', '长安区', '中山东路100号', 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `address` VALUES (9, 1, '张三', '13800138000', '河北省', '石家庄市', '裕华区', '槐安路200号', 0, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `address` VALUES (10, 2, '李四', '13900139000', '河北省', '石家庄市', '赵县', '赵州桥景区路1号', 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `address` VALUES (11, 119, 'er', '13822221111', '广东省', '肇庆市', '鼎湖区', '鼎湖区广州应用科技学院(肇庆校区)', 0, '2026-06-15 23:27:03', '2026-06-16 08:53:24');
INSERT INTO `address` VALUES (12, 119, 'w', '12344441111', '广东省', '肇庆市', '鼎湖区', '鼎湖区广州应用科技学院(肇庆校区)', 1, '2026-06-16 08:53:24', '2026-06-16 08:53:24');
INSERT INTO `address` VALUES (13, 119, '2', '13715744444', '广东省', '肇庆市', '鼎湖区', '鼎湖区广州应用科技学院(肇庆校区)', 0, '2026-06-16 09:43:43', '2026-06-16 09:43:43');

-- ----------------------------
-- Table structure for cart
-- ----------------------------
DROP TABLE IF EXISTS `cart`;
CREATE TABLE `cart`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NULL DEFAULT NULL,
  `product_id` bigint NOT NULL,
  `quantity` int NOT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  `user_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of cart
-- ----------------------------

-- ----------------------------
-- Table structure for cultural_info
-- ----------------------------
DROP TABLE IF EXISTS `cultural_info`;
CREATE TABLE `cultural_info`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '信息ID',
  `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '信息标题',
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '信息类别',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '信息内容',
  `cover_image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '封面图片URL',
  `author` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '作者',
  `source` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '来源',
  `publish_time` datetime NULL DEFAULT NULL COMMENT '发布时间',
  `view_count` int NULL DEFAULT 0 COMMENT '浏览次数',
  `status` tinyint(1) NULL DEFAULT 1 COMMENT '状态：1-发布，0-草稿',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 25 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '文创信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of cultural_info
-- ----------------------------
INSERT INTO `cultural_info` VALUES (23, '赵州桥的历史沿革', '历史', '赵州桥，又称安济桥，建于隋代大业年间（公元595年—605年），由著名匠师李春设计建造，距今已有1400多年历史，是世界上现存年代最久远、跨度最大、保存最完整的单孔坦弧敞肩石拱桥。', '/assets/赵州桥志-河北省赵县文物旅游局人民交通出版社.jpg', '李春', '河北博物院', '2026-06-08 12:33:09', 0, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `cultural_info` VALUES (24, '赵州桥的建筑艺术', '艺术', '赵州桥采用敞肩式结构，在主拱两端各设两个小拱，既减轻桥身重量又增加排水能力。桥身全部用石灰石砌成，全长64.4米，跨度37.02米，桥面宽9米。这种设计比欧洲同类桥梁早了700多年。', '/assets/长城文创-榫卯赵州桥.jpg', '王工', '中国古桥研究会', '2026-06-08 12:33:09', 0, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `cultural_info` VALUES (25, '赵州桥的传说故事', '文化', '关于赵州桥的传说很多，其中最著名的当属鲁班修桥的故事。相传鲁班一夜之间修成赵州桥，张果老和柴王爷先后过桥试其坚固，桥身留下驴蹄印和车道沟痕，成为\"桥上留仙迹\"的千古佳话。', '/assets/赵州桥文创折扇.jpg', '赵老师', '民间文学', '2026-06-08 12:33:09', 0, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09');

-- ----------------------------
-- Table structure for cultural_product
-- ----------------------------
DROP TABLE IF EXISTS `cultural_product`;
CREATE TABLE `cultural_product`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '产品ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '产品名称',
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '产品类别',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '产品描述',
  `price` decimal(10, 2) NULL DEFAULT NULL COMMENT '产品价格',
  `image_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '产品图片URL',
  `stock` int NULL DEFAULT 0 COMMENT '库存数量',
  `status` tinyint(1) NULL DEFAULT 1 COMMENT '状态：1-上架，0-下架',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `created_at` datetime(6) NULL DEFAULT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 71 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '文创产品表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of cultural_product
-- ----------------------------
INSERT INTO `cultural_product` VALUES (58, '赵州桥冰箱贴', '纪念品', '赵州桥元素珐琅冰箱贴，精致工艺', 20.00, '/assets/赵州桥冰箱贴.jpg', 494, 1, '2026-06-08 12:33:09', '2026-06-23 14:14:08', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (59, '赵州桥流麻冰箱贴', '纪念品', '赵州桥流沙动态冰箱贴，创意设计', 28.00, '/assets/赵州桥流麻冰箱贴.jpg', 300, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (60, '赵州桥纪念印章', '纪念品', '赵州桥主题纪念印章，收藏佳品', 15.00, '/assets/赵州桥印章.jpg', 200, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (61, '赵州桥李春纪念印章', '纪念品', '李春匠师纪念印章，致敬建桥先贤', 18.00, '/assets/赵州桥印章2-李春.jpg', 200, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (62, '赵州桥挂件', '饰品', '赵州桥造型精美挂件，随身携带', 12.00, '/assets/赵州桥挂件.jpg', 400, 1, '2026-06-08 12:33:09', '2026-06-08 12:36:54', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (63, '赵州桥文创折扇', '饰品', '赵州桥水墨画文创折扇，夏日必备', 35.00, '/assets/赵州桥文创折扇.jpg', 150, 1, '2026-06-08 12:33:09', '2026-06-08 12:37:24', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (64, '榫卯赵州桥模型', '模型', '长城文创联名榫卯结构赵州桥模型', 128.00, '/assets/长城文创-榫卯赵州桥.jpg', 50, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (65, '赵州桥梨花折扇冰淇淋', '食品', '赵州桥联名梨花折扇造型冰淇淋', 18.00, '/assets/赵州桥梨花折扇冰淇淋实物.jpg', 300, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (66, '赵县古树梨膏', '食品', '赵县百年古树雪梨熬制梨膏', 38.00, '/assets/梨文化-雪梨膏-赵县古树梨.jpg', 200, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (67, '赵县雪梨片', '食品', '赵县特产雪梨干片，天然无添加', 25.00, '/assets/梨文化-雪梨片.jpg', 250, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (68, '赵县雪梨茶', '食品', '赵县雪梨花草茶，清润养颜', 30.00, '/assets/梨文化-雪梨茶.jpg', 180, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (69, '赵州桥志', '书籍', '河北省赵县文物旅游局编撰的赵州桥志', 58.00, '/assets/赵州桥志-河北省赵县文物旅游局人民交通出版社.jpg', 80, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');
INSERT INTO `cultural_product` VALUES (70, '李春修建赵州桥', '书籍', '猫十三著作，讲述李春修建赵州桥的历史故事', 45.00, '/assets/【新华文轩】李春修建赵州桥-猫十三正版书籍.jpg', 100, 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', '2026-06-08 12:33:09.000000', '2026-06-08 12:33:09.000000');

-- ----------------------------
-- Table structure for orders
-- ----------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `address_id` bigint NULL DEFAULT NULL,
  `create_time` datetime(6) NULL DEFAULT NULL,
  `item_id` bigint NOT NULL,
  `item_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `order_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `order_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `pay_method` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `pay_time` datetime(6) NULL DEFAULT NULL,
  `price` decimal(10, 2) NOT NULL,
  `quantity` int NOT NULL,
  `remark` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `total_amount` decimal(10, 2) NOT NULL,
  `update_time` datetime(6) NULL DEFAULT NULL,
  `user_id` bigint NOT NULL,
  `visit_date` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `visit_time_slot` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `UK_g8pohnngqi5x1nask7nff2u7w`(`order_no` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 37 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of orders
-- ----------------------------
INSERT INTO `orders` VALUES (6, 11, '2026-06-15 23:27:06.352000', 58, '赵州桥冰箱贴', 'ORD2026061561134914', 'cultural', 'wechat', '2026-06-15 23:27:07.499000', 20.00, 1, '', 'PAID', 20.00, '2026-06-15 23:27:07.503000', 119, NULL, NULL);
INSERT INTO `orders` VALUES (7, 12, '2026-06-16 08:53:29.710000', 58, '赵州桥冰箱贴', 'ORD2026061689800654', 'cultural', 'wechat', '2026-06-16 08:53:50.278000', 20.00, 1, '', 'PAID', 20.00, '2026-06-16 08:53:50.290000', 119, NULL, NULL);
INSERT INTO `orders` VALUES (8, NULL, '2026-06-16 08:54:19.313000', 9, '赵州桥成人票', 'ORD2026061645724231', 'ticket', 'wechat', '2026-06-16 08:54:20.383000', 40.00, 1, '', 'PAID', 40.00, '2026-06-16 08:54:20.385000', 119, '2026-06-16', NULL);
INSERT INTO `orders` VALUES (9, 12, '2026-06-16 09:43:54.870000', 58, '赵州桥冰箱贴', 'ORD2026061685741517', 'cultural', 'wechat', '2026-06-16 09:44:04.826000', 20.00, 1, '', 'PAID', 20.00, '2026-06-16 09:44:04.843000', 119, NULL, NULL);
INSERT INTO `orders` VALUES (10, NULL, '2026-06-19 17:11:44.438000', 9, '赵州桥成人票', 'ORD2026061933018227', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-19 17:11:44.438000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (11, 1, '2026-06-19 17:11:45.423000', 58, '赵州桥冰箱贴', 'ORD2026061974275890', 'cultural', NULL, NULL, 20.00, 1, '', 'PENDING', 20.00, '2026-06-19 17:11:45.423000', 113, NULL, NULL);
INSERT INTO `orders` VALUES (12, NULL, '2026-06-19 17:13:12.129000', 9, '赵州桥成人票', 'ORD2026061937409155', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-19 17:13:12.129000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (13, 1, '2026-06-19 17:13:12.776000', 58, '赵州桥冰箱贴', 'ORD2026061989199995', 'cultural', NULL, NULL, 20.00, 1, '', 'PENDING', 20.00, '2026-06-19 17:13:12.776000', 113, NULL, NULL);
INSERT INTO `orders` VALUES (14, NULL, '2026-06-19 19:53:48.192000', 9, '赵州桥成人票', 'ORD2026061986828415', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-19 19:53:48.193000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (15, NULL, '2026-06-23 13:27:51.518000', 9, '赵州桥成人票', 'ORD2026062394074261', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 13:27:51.518000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (16, 12, '2026-06-23 14:14:08.559000', 58, '赵州桥冰箱贴', 'ORD2026062335477345', 'cultural', NULL, NULL, 20.00, 1, '', 'PENDING', 20.00, '2026-06-23 14:14:08.561000', 119, NULL, NULL);
INSERT INTO `orders` VALUES (17, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062305460500', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (18, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062329000007', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (19, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062343581141', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (20, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062301918909', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (21, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062360418635', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (22, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062374055375', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (23, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062361764127', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (24, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062354815096', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (25, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062330291406', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (26, NULL, '2026-06-23 17:09:13.617000', 9, '赵州桥成人票', 'ORD2026062316507664', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.618000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (27, NULL, '2026-06-23 17:09:13.951000', 9, '赵州桥成人票', 'ORD2026062339000658', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.951000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (28, NULL, '2026-06-23 17:09:13.955000', 9, '赵州桥成人票', 'ORD2026062376675982', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.955000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (29, NULL, '2026-06-23 17:09:13.965000', 9, '赵州桥成人票', 'ORD2026062300798027', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.965000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (30, NULL, '2026-06-23 17:09:13.965000', 9, '赵州桥成人票', 'ORD2026062395961071', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.965000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (31, NULL, '2026-06-23 17:09:13.952000', 9, '赵州桥成人票', 'ORD2026062320794134', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.952000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (32, NULL, '2026-06-23 17:09:13.962000', 9, '赵州桥成人票', 'ORD2026062382005663', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.962000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (33, NULL, '2026-06-23 17:09:13.965000', 9, '赵州桥成人票', 'ORD2026062360593245', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.965000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (34, NULL, '2026-06-23 17:09:13.954000', 9, '赵州桥成人票', 'ORD2026062342947770', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.954000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (35, NULL, '2026-06-23 17:09:13.976000', 9, '赵州桥成人票', 'ORD2026062310272660', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.976000', 113, '2026-07-01', '09:00-11:00');
INSERT INTO `orders` VALUES (36, NULL, '2026-06-23 17:09:13.970000', 9, '赵州桥成人票', 'ORD2026062347643284', 'ticket', NULL, NULL, 40.00, 1, '', 'PENDING', 40.00, '2026-06-23 17:09:13.970000', 113, '2026-07-01', '09:00-11:00');

-- ----------------------------
-- Table structure for reservation
-- ----------------------------
DROP TABLE IF EXISTS `reservation`;
CREATE TABLE `reservation`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) NULL DEFAULT NULL,
  `date` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `product_id` bigint NOT NULL,
  `remark` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `status` int NOT NULL,
  `time` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `updated_at` datetime(6) NULL DEFAULT NULL,
  `user_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of reservation
-- ----------------------------

-- ----------------------------
-- Table structure for ticket
-- ----------------------------
DROP TABLE IF EXISTS `ticket`;
CREATE TABLE `ticket`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '门票ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '门票名称',
  `type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '门票类型',
  `price` decimal(10, 2) NOT NULL COMMENT '门票价格',
  `stock` int NOT NULL DEFAULT 0 COMMENT '库存数量',
  `description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '门票描述',
  `valid_date` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '有效期说明',
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '状态：1-在售，0-下架',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_type`(`type` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 13 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '门票表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of ticket
-- ----------------------------
INSERT INTO `ticket` VALUES (9, '赵州桥成人票', '成人票', 40.00, 475, '赵州桥景区成人参观门票', '购买后30天内有效', 1, '2026-06-08 12:33:09', '2026-06-23 17:09:13');
INSERT INTO `ticket` VALUES (10, '赵州桥学生票', '学生票', 20.00, 200, '赵州桥景区学生参观门票（需出示学生证）', '购买后30天内有效', 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket` VALUES (11, '赵州桥团体票', '团体票', 25.00, 300, '赵州桥景区团体参观门票（10人以上）', '购买后30天内有效', 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket` VALUES (12, '赵州桥免票预约', '免票预约', 0.00, 100, '赵州桥景区免票人群预约（需符合免票政策）', '请选择游览日期', 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09');

-- ----------------------------
-- Table structure for ticket_heatmap
-- ----------------------------
DROP TABLE IF EXISTS `ticket_heatmap`;
CREATE TABLE `ticket_heatmap`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `date` date NOT NULL COMMENT '日期',
  `time_slot` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '时段',
  `count` int NOT NULL DEFAULT 0 COMMENT '预约人数',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_date_slot`(`date` ASC, `time_slot` ASC) USING BTREE,
  INDEX `idx_date`(`date` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 467 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '门票热力图统计表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of ticket_heatmap
-- ----------------------------
INSERT INTO `ticket_heatmap` VALUES (316, '2026-06-01', '08:00-10:00', 10, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (317, '2026-06-01', '10:00-12:00', 27, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (318, '2026-06-01', '12:00-14:00', 12, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (319, '2026-06-01', '14:00-16:00', 43, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (320, '2026-06-01', '16:00-18:00', 25, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (321, '2026-06-02', '08:00-10:00', 21, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (322, '2026-06-02', '10:00-12:00', 28, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (323, '2026-06-02', '12:00-14:00', 10, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (324, '2026-06-02', '14:00-16:00', 21, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (325, '2026-06-02', '16:00-18:00', 14, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (326, '2026-06-03', '08:00-10:00', 13, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (327, '2026-06-03', '10:00-12:00', 32, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (328, '2026-06-03', '12:00-14:00', 13, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (329, '2026-06-03', '14:00-16:00', 47, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (330, '2026-06-03', '16:00-18:00', 21, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (331, '2026-06-04', '08:00-10:00', 26, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (332, '2026-06-04', '10:00-12:00', 42, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (333, '2026-06-04', '12:00-14:00', 8, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (334, '2026-06-04', '14:00-16:00', 28, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (335, '2026-06-04', '16:00-18:00', 26, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (336, '2026-06-05', '08:00-10:00', 12, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (337, '2026-06-05', '10:00-12:00', 30, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (338, '2026-06-05', '12:00-14:00', 10, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (339, '2026-06-05', '14:00-16:00', 25, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (340, '2026-06-05', '16:00-18:00', 16, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (341, '2026-06-06', '08:00-10:00', 33, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (342, '2026-06-06', '10:00-12:00', 40, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (343, '2026-06-06', '12:00-14:00', 7, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (344, '2026-06-06', '14:00-16:00', 39, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (345, '2026-06-06', '16:00-18:00', 39, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (346, '2026-06-07', '08:00-10:00', 19, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (347, '2026-06-07', '10:00-12:00', 50, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (348, '2026-06-07', '12:00-14:00', 14, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (349, '2026-06-07', '14:00-16:00', 36, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (350, '2026-06-07', '16:00-18:00', 46, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (351, '2026-06-08', '08:00-10:00', 26, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (352, '2026-06-08', '10:00-12:00', 28, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (353, '2026-06-08', '12:00-14:00', 10, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (354, '2026-06-08', '14:00-16:00', 45, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (355, '2026-06-08', '16:00-18:00', 27, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (356, '2026-06-09', '08:00-10:00', 18, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (357, '2026-06-09', '10:00-12:00', 48, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (358, '2026-06-09', '12:00-14:00', 9, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (359, '2026-06-09', '14:00-16:00', 49, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (360, '2026-06-09', '16:00-18:00', 20, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (361, '2026-06-10', '08:00-10:00', 21, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (362, '2026-06-10', '10:00-12:00', 46, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (363, '2026-06-10', '12:00-14:00', 10, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (364, '2026-06-10', '14:00-16:00', 20, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (365, '2026-06-10', '16:00-18:00', 30, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (366, '2026-06-11', '08:00-10:00', 24, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (367, '2026-06-11', '10:00-12:00', 21, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (368, '2026-06-11', '12:00-14:00', 6, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (369, '2026-06-11', '14:00-16:00', 23, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (370, '2026-06-11', '16:00-18:00', 12, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (371, '2026-06-12', '08:00-10:00', 15, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (372, '2026-06-12', '10:00-12:00', 49, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (373, '2026-06-12', '12:00-14:00', 13, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (374, '2026-06-12', '14:00-16:00', 43, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (375, '2026-06-12', '16:00-18:00', 17, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (376, '2026-06-13', '08:00-10:00', 27, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (377, '2026-06-13', '10:00-12:00', 46, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (378, '2026-06-13', '12:00-14:00', 18, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (379, '2026-06-13', '14:00-16:00', 48, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (380, '2026-06-13', '16:00-18:00', 16, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (381, '2026-06-14', '08:00-10:00', 37, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (382, '2026-06-14', '10:00-12:00', 39, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (383, '2026-06-14', '12:00-14:00', 9, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (384, '2026-06-14', '14:00-16:00', 70, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (385, '2026-06-14', '16:00-18:00', 37, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (386, '2026-06-15', '08:00-10:00', 21, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (387, '2026-06-15', '10:00-12:00', 46, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (388, '2026-06-15', '12:00-14:00', 14, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (389, '2026-06-15', '14:00-16:00', 37, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (390, '2026-06-15', '16:00-18:00', 17, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (391, '2026-06-16', '08:00-10:00', 29, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (392, '2026-06-16', '10:00-12:00', 36, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (393, '2026-06-16', '12:00-14:00', 6, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (394, '2026-06-16', '14:00-16:00', 24, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (395, '2026-06-16', '16:00-18:00', 13, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (396, '2026-06-17', '08:00-10:00', 22, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (397, '2026-06-17', '10:00-12:00', 31, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (398, '2026-06-17', '12:00-14:00', 14, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (399, '2026-06-17', '14:00-16:00', 20, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (400, '2026-06-17', '16:00-18:00', 29, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (401, '2026-06-18', '08:00-10:00', 21, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (402, '2026-06-18', '10:00-12:00', 30, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (403, '2026-06-18', '12:00-14:00', 11, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (404, '2026-06-18', '14:00-16:00', 30, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (405, '2026-06-18', '16:00-18:00', 26, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (406, '2026-06-19', '08:00-10:00', 29, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (407, '2026-06-19', '10:00-12:00', 42, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (408, '2026-06-19', '12:00-14:00', 15, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (409, '2026-06-19', '14:00-16:00', 37, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (410, '2026-06-19', '16:00-18:00', 10, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (411, '2026-06-20', '08:00-10:00', 30, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (412, '2026-06-20', '10:00-12:00', 57, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (413, '2026-06-20', '12:00-14:00', 13, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (414, '2026-06-20', '14:00-16:00', 66, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (415, '2026-06-20', '16:00-18:00', 27, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (416, '2026-06-21', '08:00-10:00', 25, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (417, '2026-06-21', '10:00-12:00', 48, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (418, '2026-06-21', '12:00-14:00', 14, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (419, '2026-06-21', '14:00-16:00', 55, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (420, '2026-06-21', '16:00-18:00', 34, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (421, '2026-06-22', '08:00-10:00', 23, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (422, '2026-06-22', '10:00-12:00', 22, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (423, '2026-06-22', '12:00-14:00', 12, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (424, '2026-06-22', '14:00-16:00', 32, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (425, '2026-06-22', '16:00-18:00', 27, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (426, '2026-06-23', '08:00-10:00', 24, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (427, '2026-06-23', '10:00-12:00', 21, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (428, '2026-06-23', '12:00-14:00', 6, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (429, '2026-06-23', '14:00-16:00', 46, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (430, '2026-06-23', '16:00-18:00', 11, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (431, '2026-06-24', '08:00-10:00', 19, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (432, '2026-06-24', '10:00-12:00', 20, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (433, '2026-06-24', '12:00-14:00', 14, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (434, '2026-06-24', '14:00-16:00', 30, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (435, '2026-06-24', '16:00-18:00', 26, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (436, '2026-06-25', '08:00-10:00', 15, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (437, '2026-06-25', '10:00-12:00', 32, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (438, '2026-06-25', '12:00-14:00', 12, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (439, '2026-06-25', '14:00-16:00', 20, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (440, '2026-06-25', '16:00-18:00', 24, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (441, '2026-06-26', '08:00-10:00', 24, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (442, '2026-06-26', '10:00-12:00', 36, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (443, '2026-06-26', '12:00-14:00', 12, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (444, '2026-06-26', '14:00-16:00', 22, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (445, '2026-06-26', '16:00-18:00', 10, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (446, '2026-06-27', '08:00-10:00', 24, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (447, '2026-06-27', '10:00-12:00', 43, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (448, '2026-06-27', '12:00-14:00', 15, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (449, '2026-06-27', '14:00-16:00', 31, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (450, '2026-06-27', '16:00-18:00', 27, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (451, '2026-06-28', '08:00-10:00', 19, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (452, '2026-06-28', '10:00-12:00', 36, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (453, '2026-06-28', '12:00-14:00', 25, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (454, '2026-06-28', '14:00-16:00', 59, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (455, '2026-06-28', '16:00-18:00', 32, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (456, '2026-06-29', '08:00-10:00', 23, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (457, '2026-06-29', '10:00-12:00', 30, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (458, '2026-06-29', '12:00-14:00', 11, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (459, '2026-06-29', '14:00-16:00', 42, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (460, '2026-06-29', '16:00-18:00', 16, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (461, '2026-06-30', '08:00-10:00', 24, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (462, '2026-06-30', '10:00-12:00', 21, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (463, '2026-06-30', '12:00-14:00', 13, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (464, '2026-06-30', '14:00-16:00', 43, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (465, '2026-06-30', '16:00-18:00', 11, '2026-06-08 12:33:09', '2026-06-08 12:33:09');
INSERT INTO `ticket_heatmap` VALUES (466, '2026-07-01', '09:00-11:00', 24, '2026-06-19 17:11:45', '2026-06-23 17:09:14');

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '用户名',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '手机号',
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '状态：1-正常，0-停用',
  `created_at` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `avatar_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `nickname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `open_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  `password` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uniq_email`(`email` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 122 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES (113, 'zhangsan', NULL, '13800138000', 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', NULL, '张三', NULL, '123456');
INSERT INTO `user` VALUES (114, 'lisi', NULL, '13900139000', 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', NULL, '李四', NULL, '123456');
INSERT INTO `user` VALUES (115, 'wangwu', NULL, '13700137000', 1, '2026-06-08 12:33:09', '2026-06-08 12:33:09', NULL, '王五', NULL, '123456');
INSERT INTO `user` VALUES (116, 'wx_hq0VQ8G7', NULL, NULL, 1, '2026-06-08 12:38:17', '2026-06-08 12:38:17', NULL, '微信用户', 'mock_openid_0f1VQ8Ga1PZQQL0STzJa1BLjhq0VQ8G7', NULL);
INSERT INTO `user` VALUES (117, 'ee', NULL, NULL, 1, '2026-06-08 12:39:02', '2026-06-08 12:39:02', NULL, 'ee', NULL, '123456');
INSERT INTO `user` VALUES (118, '晓歌', '2403106324@qq.com', NULL, 1, '2026-06-15 22:36:17', '2026-06-15 22:36:17', 'https://vbrt5eemmz6k.ngrok.xiaomiqiu123.top/user-service/avatars/2e701b5f-a68c-498c-9fa6-216e02ab5687.jpg', '晓歌', NULL, '123456');
INSERT INTO `user` VALUES (119, 'wx_3M3Ogfl5', NULL, NULL, 1, '2026-06-15 23:25:52', '2026-06-16 08:52:55', 'https://vbrt5eemmz6k.ngrok.xiaomiqiu123.top/user-service/avatars/5b77ebaf-7a3d-4a81-9c40-0759fa476bad.jpg', 'w', 'mock_openid_0a1Ogfll265ORh4kyPol2hiu3M3Ogfl5', NULL);
INSERT INTO `user` VALUES (120, '111', '21485@qq.com', NULL, 1, '2026-06-16 09:45:06', '2026-06-16 09:45:06', NULL, '11111', NULL, '111111');
INSERT INTO `user` VALUES (121, 'qq', NULL, NULL, 1, '2026-06-23 14:15:32', '2026-06-23 14:15:32', NULL, '夜刀', NULL, '123456');

SET FOREIGN_KEY_CHECKS = 1;
