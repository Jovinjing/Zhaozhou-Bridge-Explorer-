/**
 * 热点位置配置（用户使用十字准星工具逐个捕获）
 *
 * 全景图采用等距柱状投影，θ=1.0 对应画面中心。
 * 坐标通过按 C 开启工具、十字准星对准构件后按 Space 捕获。
 */
/**
 * 热点位置配置（用户使用十字准星工具逐个捕获）
 *
 * 全景图采用等距柱状投影，θ=1.0 对应画面中心。
 * 坐标通过按 C 开启工具、十字准星对准构件后按 Space 捕获。
 */
const HOTSPOTS = [
  { id: 'pier',         name: '桥台',   theta: 0.3347, phi: 0.6016, color: '#BCAAA4' },
  { id: 'small_arch',   name: '敞肩拱', theta: 0.4035, phi: 0.6009, color: '#FF6B6B' },
  { id: 'bridge_deck',  name: '桥面',   theta: 0.4157, phi: 0.5685, color: '#8D6E63' },
  { id: 'railing',      name: '栏板',   theta: 0.5114, phi: 0.5757, color: '#4ECDC4' },
  { id: 'pillar',       name: '梁柱',   theta: 0.6730, phi: 0.5719, color: '#45B7D1' },
  { id: 'main_arch',    name: '主拱',   theta: 0.5312, phi: 0.5850, color: '#FFD700' },
  { id: 'iron_parts',   name: '腰铁',   theta: 0.6067, phi: 0.5906, color: '#78909C' },
];

/**
 * 球面坐标转笛卡尔坐标（Three.js 右手系）
 */
export function sphericalToCartesian(theta, phi, radius) {
  const x = radius * Math.sin(Math.PI * phi) * Math.sin(Math.PI * theta);
  const y = radius * Math.cos(Math.PI * phi);
  const z = radius * Math.sin(Math.PI * phi) * Math.cos(Math.PI * theta);
  return [x, y, z];
}

export default HOTSPOTS;
