/**
 * 赵州桥 H5 前端 — 配置
 *
 * 开发时 Vite proxy 将 /api 转发到 localhost:8080
 * 生产时改 API_BASE 为后端实际地址
 */
const config = {
  // AI 后端地址（开发时走 Vite proxy，生产时填内网穿透或部署地址）
  API_BASE: '',

  // SSE 超时（毫秒）
  SSE_TIMEOUT: 180_000,

  // 全景图素材（由于没有现成的 360° 照片，使用一张占位图）
  // TODO: 替换为实际赵州桥 360° 全景照片
  PANORAMA_IMAGE: '/panoramas/placeholder.jpg',

  // 构件名称与元数据
  COMPONENTS: [
    { id: 'main_arch',    name: '主拱',   category: 'structure', desc: '主拱——净跨 37.02 米，1400 年前的世界之最' },
    { id: 'small_arch',   name: '敞肩拱', category: 'structure', desc: '敞肩拱——世界首创的敞肩设计，减轻自重 20%' },
    { id: 'railing',      name: '栏板',   category: 'art',       desc: '栏板——隋代石雕艺术的珍品' },
    { id: 'pillar',       name: '梁柱',   category: 'art',       desc: '梁柱——柱头雕刻精美，龙口含珠、狮兽造型' },
    { id: 'iron_parts',   name: '腰铁',   category: 'structure', desc: '腰铁——腰铁、铁拉杆，横向连接各道拱券' },
    { id: 'bridge_deck',  name: '桥面',   category: 'structure', desc: '桥面——宽 9.6 米，古代车马通行的主干道' },
    { id: 'pier',         name: '桥台',   category: 'structure', desc: '桥台——坐落在密实粗砂层上，承载全桥重量' },
  ],
};

export default config;
