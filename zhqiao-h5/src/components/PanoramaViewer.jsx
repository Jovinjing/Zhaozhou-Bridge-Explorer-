import { useRef, Suspense } from 'react';
import { OrbitControls, Html } from '@react-three/drei';
import { useLoader, useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import HotspotMarker from './HotspotMarker.jsx';
import HOTSPOTS, { sphericalToCartesian } from '../constants/hotspots.js';

// 全景图路径（等距柱状投影 360° 照片）
const PANORAMA_PATH = '/panoramas/panorama.png';

/**
 * 全景球体（使用真实纹理）
 */
function PanoramaSphere() {
  const texture = useLoader(THREE.TextureLoader, PANORAMA_PATH);
  // 等距柱状投影：水平方向重复包裹消除左右接缝，垂直方向夹紧
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return (
    <mesh rotation={[0, 0, 0]}>
      <sphereGeometry args={[10, 64, 64]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} toneMapped={false} />
    </mesh>
  );
}

/**
 * 全景查看器组件
 */
export default function PanoramaViewer({ activeHotspotId, onHotspotClick }) {
  const controlsRef = useRef(null);

  return (
    <>
      <Suspense fallback={null}>
        <PanoramaSphere />
      </Suspense>

      {/* 热点标记 */}
      {HOTSPOTS.map((hp) => {
        const pos = sphericalToCartesian(hp.theta, hp.phi, 9.8);
        return (
          <HotspotMarker
            key={hp.id}
            position={pos}
            name={hp.name}
            color={hp.color}
            isActive={hp.id === activeHotspotId}
            onClick={() => onHotspotClick?.(hp)}
          />
        );
      })}

      <OrbitControls
        ref={controlsRef}
        enableZoom={true} enablePan={false}
        rotateSpeed={0.4} zoomSpeed={0.6}
        minDistance={0.5} maxDistance={5}
        target={[0, 0, 0]}
      />
    </>
  );
}
