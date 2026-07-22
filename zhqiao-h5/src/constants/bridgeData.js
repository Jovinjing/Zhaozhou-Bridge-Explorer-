/**
 * 赵州桥科普 — 全局数据常量
 * 统一管理所有景点信息、商品、热点等数据
 */

// ─── 赵州桥构件（用于全景热点和构件列表） ──────────────────────────
export const COMPONENTS = [
  { id: 'arch',     name: '主拱券',    desc: '37.02m 跨度圆弧石拱' },
  { id: 'sidearch', name: '小拱',      desc: '敞肩式副拱泄洪设计' },
  { id: 'deck',     name: '桥面',      desc: '9 米宽弧形桥面' },
  { id: 'pillar',   name: '望柱',      desc: '28 根蟠龙纹石柱' },
  { id: 'joint',    name: '腰铁',      desc: '铁件连接无砂浆拼合' },
  { id: 'railing',  name: '栏板',      desc: '42 块隋唐石刻栏板' },
  { id: 'river',    name: '洨河',      desc: '桥跨洨河水文环境' },
]

export const COMPONENT_MAP = Object.fromEntries(COMPONENTS.map(c => [c.id, c]))

// ─── 全景热点标记 ─────────────────────────────────────────────────
export const HOTSPOTS = [
  { id: 1, x: 30, y: 52, label: '主拱券',  componentId: 'arch' },
  { id: 2, x: 18, y: 63, label: '小拱',    componentId: 'sidearch' },
  { id: 3, x: 50, y: 37, label: '桥面',    componentId: 'deck' },
  { id: 4, x: 70, y: 55, label: '望柱',    componentId: 'pillar' },
  { id: 5, x: 50, y: 78, label: '水文',    componentId: 'river' },
]

// ─── AI 科普内容（四个标签页） ──────────────────────────────────────
export const AI_CONTENT = {
  历史: {
    title: '千年古桥的历史沿革',
    paragraphs: [
      '赵州桥，学名安济桥，坐落于河北省石家庄市赵县洨河之上，由隋代工匠李春设计建造，始建于公元595—605年间（隋开皇至大业年间），是世界上现存最早、保存最完好的单孔圆弧式石拱桥。',
      '1961年，赵州桥被列为首批全国重点文物保护单位。历史上经历数十次洪水侵袭、8次强烈地震及多次战乱，依然完好屹立。其独创的"敞肩拱"结构比欧洲同类桥梁早800余年，被誉为"华夏第一桥"。',
      '唐代文献《安济桥铭》记载李春之名，使其成为中国历史上有据可查的最早桥梁工程师。宋代欧阳修誉之"天下第一桥"，历代文人墨客均有题咏，传颂至今。',
    ],
  },
  结构: {
    title: '开肩拱的建筑奥秘',
    paragraphs: [
      '主孔跨度37.02米，矢高7.23米，矢跨比约为1:5.12，拱圈由28道并列的薄石券组成，每道厚仅1.03米，既保证强度又大幅减轻自重，形成优雅的弧线造型。',
      '最具革命性的创新是"敞肩设计"——大拱两肩各设两个小拱，形成四个通透的券孔。此设计可节省石材约2/3，减轻桥重约15.3%，同时利于洪水通过，将实用性与美观性完美融合。',
      '全桥未用一滴灰浆，28道拱圈之间以铁钉相扣，横向以腰铁连接，依靠精密的石料加工和力学原理实现千年屹立。现代工程分析显示，其结构安全系数高达5-6倍。',
    ],
  },
  文化: {
    title: '石刻艺术与文化意涵',
    paragraphs: [
      '桥面两侧共设栏板42块、望柱44根，雕刻题材涵盖蟠龙、雄狮、花卉、几何纹饰等，线条流畅，刀工精湛，是隋唐石刻艺术的重要标本，展现了古代工匠的审美高度。',
      '2000年入选"中国千年古桥"代表之列，2015年赵州桥景区荣列国家AAAA级旅游景区，每年吸引逾百万游客前往参观。桥身已成为中华民族工程智慧与文化自信的重要象征。',
      '历代题咏甚丰：唐代张嘉贞《安济桥铭》赞曰"制造奇特，人不知其所以为"；宋代欧阳修称之"天下第一桥"；现代桥梁工程学家茅以升誉之"世界桥梁建设史上的里程碑"。',
    ],
  },
  工艺: {
    title: '隋代工程技术的巅峰',
    paragraphs: [
      '建桥所用石灰岩采自当地太行山脉，每块重达数百斤至数千斤不等，全凭人力运至现场。石料切割精度达毫米级，接缝处无需任何粘合剂，体现了隋代石工的顶尖技艺。',
      '李春首创"纵向并列砌筑法"，将拱圈分为28道独立券石，不仅便于施工，更允许局部更换而不影响整体结构——这种模块化思维领先世界工程史数个世纪。',
      '据现代有限元分析，赵州桥在满载条件下的最大应力仅为石材抗压强度的1/6，远低于安全限值。这充分体现了李春对材料力学与结构力学的深刻直觉与精准把握。',
    ],
  },
}

export const AI_TABS = ['历史', '结构', '文化', '工艺']

export const QA_PAIRS = [
  { q: '赵州桥有多老？', a: '赵州桥建于公元595至605年隋朝年间，距今已超过1400年，是世界上现存最早、保存最完好的石拱桥。' },
  { q: '谁设计建造了赵州桥？', a: '赵州桥由隋代杰出工匠李春设计并主持建造。李春的名字留载于唐代文献《安济桥铭》中，是中国历史上有据可查的最早桥梁工程师之一。' },
  { q: '敞肩拱有什么优势？', a: '敞肩拱在主拱两肩开设小拱，可节省石材约2/3，减轻桥身自重约15.3%，并显著提升泄洪能力。这一设计比欧洲类似结构早800余年，被视为古代工程史上的革命性创新。' },
  { q: '赵州桥经历过哪些考验？', a: '赵州桥历史上经历了50余次较大洪水、8次强烈地震，以及多次战争破坏，1400年来依然完好屹立。现代工程评估显示，其结构安全系数高达5-6倍，远超设计需求。' },
]

export const HOTSPOT_INFO = {
  1: { tab: '结构', content: '主跨37.02米，矢高7.23米，矢跨比约1/5，拱圈由28道并列薄石券组成。这是世界上现存最早的开肩式石拱桥主体结构，体现了隋代工匠对力学的精深理解。' },
  2: { tab: '结构', content: '两端各设两个小拱（跨度3.81米和2.85米），此"敞肩"设计节省石材约2/3，减轻桥重约15.3%，并显著提升泄洪能力，比欧洲同类设计早800余年。' },
  3: { tab: '工艺', content: '桥面微呈弧形，宽9米，坡度和缓，两侧设护栏，雕有龙兽纹样。历经1400年仍可承重通行，体现了隋代工匠对路面荷载的精确计算。' },
  4: { tab: '文化', content: '望柱28根，各顶雕有蟠龙、花卉等纹饰，线条流畅，刀工精湛，是隋唐石刻艺术的重要标本，部分原件现存于赵州桥博物馆。' },
  5: { tab: '历史', content: '跨越洨河，历史上经历50余次较大洪水、8次强烈地震及多次战争，历经1400年仍屹立不倒，其独特结构的抗灾能力令现代工程师叹服。' },
}

// ─── 商品数据 ────────────────────────────────────────────────────
export const PRODUCTS = [
  { id: 1, name: '赵州桥纪念铜牌', nameEn: 'Bronze Commemorative Plaque', price: 128, category: '纪念品', stock: 45, img: 'https://images.unsplash.com/photo-1608756077923-970e2b9f8851?w=400&h=300&fit=crop&auto=format', desc: '精铸铜质纪念牌，正面浮雕赵州桥全景，背面刻有建桥年份及历史简介，典藏价值极高。全品手工打磨，配精美木质底座。' },
  { id: 2, name: '石拱桥陶瓷茶杯', nameEn: 'Stone Arch Bridge Teacup', price: 88, category: '纪念品', stock: 82, img: 'https://images.unsplash.com/photo-1566221473117-462040941772?w=400&h=300&fit=crop&auto=format', desc: '景德镇青瓷工艺，杯身描绘赵州桥写意图案，釉色温润如玉，容量320ml。' },
  { id: 3, name: '传统彩绘折扇', nameEn: 'Traditional Painted Fan', price: 68, category: '饰品', stock: 120, img: 'https://images.unsplash.com/photo-1755199233352-8ed3f38c1441?w=400&h=300&fit=crop&auto=format', desc: '绢布扇面，手绘赵州桥历史场景，竹骨精工，展开尺寸35cm。' },
  { id: 4, name: '历史文化精装手册', nameEn: 'Heritage Culture Handbook', price: 58, category: '文具', stock: 200, img: 'https://images.unsplash.com/photo-1715356491625-371a3cdc40ac?w=400&h=300&fit=crop&auto=format', desc: '全彩精装128页，收录赵州桥建造史、历代修缮记录、建筑结构图解，中英双语。' },
  { id: 5, name: '赵州桥木质模型', nameEn: 'Wooden Bridge Scale Model', price: 298, category: '模型', stock: 30, img: 'https://images.unsplash.com/photo-1542347368-12798d2b08c6?w=400&h=300&fit=crop&auto=format', desc: '1:50等比精木制模型，榉木材质，可拆卸拼装，附建筑原理说明书。' },
  { id: 6, name: '丝绸刺绣方巾', nameEn: 'Embroidered Silk Scarf', price: 168, category: '饰品', stock: 60, img: 'https://images.unsplash.com/photo-1644307961915-608cc362100a?w=400&h=300&fit=crop&auto=format', desc: '苏州真丝100%，手工刺绣赵州桥四季景色，55×55cm。' },
  { id: 7, name: '拱桥造型书签套装', nameEn: 'Arch Bridge Bookmark Set', price: 22, category: '文具', stock: 350, img: 'https://images.unsplash.com/photo-1746847105970-1a88151f8c89?w=400&h=300&fit=crop&auto=format', desc: '镂空金属书签6枚一套，铜镀金工艺，每枚造型各异。' },
  { id: 8, name: '赵州桥明信片套装', nameEn: 'Bridge Postcard Collection', price: 38, category: '文具', stock: 180, img: 'https://images.unsplash.com/photo-1554454651-41c2a8b5659c?w=400&h=300&fit=crop&auto=format', desc: '共12张，汇集赵州桥四季晨昏美景及历史老照片。' },
  { id: 9, name: '青花瓷摆件', nameEn: 'Blue & White Porcelain Decor', price: 238, category: '纪念品', stock: 25, img: 'https://images.unsplash.com/photo-1767039638782-5608cce0fc10?w=400&h=300&fit=crop&auto=format', desc: '景德镇手绘青花瓷器，造型取自赵州桥四联拱结构。高28cm，附鉴定证书。' },
  { id: 10, name: '白瓷茶具套装', nameEn: 'White Porcelain Tea Set', price: 328, category: '纪念品', stock: 40, img: 'https://images.unsplash.com/photo-1601831737591-493528c5daa2?w=400&h=300&fit=crop&auto=format', desc: '一壶四杯，纯白釉面印赵州桥线描图，礼盒装。' },
  { id: 11, name: '文化T恤', nameEn: 'Heritage Culture T-Shirt', price: 128, category: '纪念品', stock: 100, img: 'https://images.unsplash.com/photo-1610335453887-bc9aa40f3389?w=400&h=300&fit=crop&auto=format', desc: '优质纯棉面料220g，正面丝印赵州桥水墨风格图案。' },
  { id: 12, name: '赵州桥拼图', nameEn: 'Bridge Jigsaw Puzzle 500pcs', price: 78, category: '模型', stock: 90, img: 'https://images.unsplash.com/photo-1721434676608-23d5f3b9aefd?w=400&h=300&fit=crop&auto=format', desc: '500片高精度拼图，画面为赵州桥全景写实摄影，含临摹参考图。' },
]

export const CATEGORIES = ['全部', '纪念品', '文具', '饰品', '食品', '模型']

// ─── 示例订单 ────────────────────────────────────────────────────
export const ORDERS = [
  { id: 'ZZ-20260318-001', date: '2026-03-18', items: '赵州桥纪念铜牌 ×1', amount: 128, status: '已完成' },
  { id: 'ZZ-20260401-002', date: '2026-04-01', items: '传统彩绘折扇 ×2, 拱桥书签套装 ×1', amount: 158, status: '已完成' },
  { id: 'ZZ-20260610-003', date: '2026-06-10', items: '赵州桥木质模型 ×1', amount: 298, status: '进行中' },
  { id: 'ZZ-20260715-004', date: '2026-07-15', items: '青花瓷摆件 ×1, 历史文化精装手册 ×1', amount: 296, status: '待付款' },
]

// ─── 示例行程 ────────────────────────────────────────────────────
export const ITINERARY_INIT = [
  { id: 1, date: '2026-08-15', time: '09:00', activity: '抵达赵县，办理入住，前往景区大门' },
  { id: 2, date: '2026-08-15', time: '10:30', activity: '参观赵州桥主桥，听专业讲解员介绍隋代工程技术' },
  { id: 3, date: '2026-08-15', time: '14:00', activity: '体验AI科普互动展馆，了解桥梁结构原理' },
  { id: 4, date: '2026-08-16', time: '09:00', activity: '参观文创商店，选购纪念品与文化周边' },
]
