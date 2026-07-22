"""
将 6 个立方体面 (Cube Map) 拼合成等距柱状投影图 (Equirectangular)
适合 Three.js 的 SphereGeometry 直接使用

用法: python cube_to_equi.py <场景名>

立方体面文件命名规则: {场景名}_cube_{前_f|右_r|后_b|左_l|上_u|下_d}.png
输出: {场景名}_equi.png
"""

import sys
import os
import math
from PIL import Image
import numpy as np

def cube_to_equirectangular(cube_dir, scene_name, equi_width=None):
    """
    将 6 个立方体面转换为等距柱状投影

    立方体面朝向 (krpano 坐标系):
        f (前/front):  +Z 方向, hlookat=0
        r (右/right):  +X 方向, hlookat=90
        b (后/back):   -Z 方向, hlookat=180
        l (左/left):   -X 方向, hlookat=270
        u (上/up):     +Y 方向
        d (下/down):   -Y 方向
    """

    # 加载 6 个面
    face_files = {
        'l': os.path.join(cube_dir, f'{scene_name}_cube_左_l.png'),
        'f': os.path.join(cube_dir, f'{scene_name}_cube_前_f.png'),
        'r': os.path.join(cube_dir, f'{scene_name}_cube_右_r.png'),
        'b': os.path.join(cube_dir, f'{scene_name}_cube_后_b.png'),
        'u': os.path.join(cube_dir, f'{scene_name}_cube_上_u.png'),
        'd': os.path.join(cube_dir, f'{scene_name}_cube_下_d.png'),
    }

    faces = {}
    face_size = None
    for key, path in face_files.items():
        if not os.path.exists(path):
            print(f'  ⚠ 找不到 {path}')
            continue
        img = Image.open(path).convert('RGB')
        faces[key] = np.array(img)
        if face_size is None:
            face_size = img.width
        print(f'  加载 {key}: {img.width}x{img.height}')

    if len(faces) < 6:
        print(f'  ❌ 只有 {len(faces)}/6 个面，需要全部 6 个')
        return None

    # 等距柱状投影尺寸
    if equi_width is None:
        equi_width = face_size * 2  # 标准: 宽 = 面尺寸 × 2
    equi_height = equi_width // 2   # 高 = 宽/2

    print(f'\n  等距柱状投影: {equi_width}x{equi_height}')
    print(f'  开始转换 (这可能需要几秒钟)...')

    # 输出图像
    out = Image.new('RGB', (equi_width, equi_height))
    out_pixels = out.load()

    half_w = face_size / 2.0
    half_h = face_size / 2.0

    # 逐像素映射
    for y in range(equi_height):
        if y % 500 == 0:
            print(f'  进度: {y}/{equi_height} 行')

        for x in range(equi_width):
            # 等距柱状坐标 → 经纬度
            # x: 0→width  映射到  -π → +π  (经度)
            # y: 0→height 映射到  +π/2 → -π/2 (纬度)
            phi = (x / equi_width) * 2 * math.pi - math.pi       # 经度 -π~π
            theta = -(y / equi_height) * math.pi + math.pi / 2    # 纬度 π/2~-π/2

            # 经纬度 → 3D 方向向量
            cos_theta = math.cos(theta)
            vx = cos_theta * math.sin(phi)
            vy = math.sin(theta)
            vz = cos_theta * math.cos(phi)

            # 找最大的坐标分量确定面
            ax, ay, az = abs(vx), abs(vy), abs(vz)

            if ax >= ay and ax >= az:
                # ±X 方向 → 左/右面
                if vx > 0:
                    face_key = 'r'  # +X → right
                    u = vz / vx
                    v = vy / vx
                else:
                    face_key = 'l'  # -X → left
                    u = -vz / -vx
                    v = vy / -vx
            elif ay >= ax and ay >= az:
                # ±Y 方向 → 上/下面
                if vy > 0:
                    face_key = 'u'  # +Y → up
                    u = -vx / vy
                    v = vz / vy
                else:
                    face_key = 'd'  # -Y → down
                    u = -vx / -vy
                    v = -vz / -vy
            else:
                # ±Z 方向 → 前/后面
                if vz > 0:
                    face_key = 'f'  # +Z → front
                    u = vx / vz
                    v = vy / vz
                else:
                    face_key = 'b'  # -Z → back
                    u = -vx / -vz
                    v = vy / -vz

            # 从 [-1,1] 映射到像素坐标
            px = int((u + 1) * half_w)
            py = int((1 - v) * half_h)

            # 边界检查
            px = max(0, min(face_size - 1, px))
            py = max(0, min(face_size - 1, py))

            out_pixels[x, y] = tuple(faces[face_key][py, px])

    # 保存
    output_path = os.path.join(cube_dir, f'{scene_name}_equi.png')
    out.save(output_path)
    file_size = os.path.getsize(output_path) / 1048576
    print(f'\n  ✅ 完成! 已保存: {output_path}')
    print(f'     分辨率: {equi_width}x{equi_height} ({file_size:.2f} MB)')

    # 也生成一张 4096x2048 的版本（Web 使用更友好）
    web_path = os.path.join(cube_dir, f'{scene_name}_equi_4096.jpg')
    out_web = out.resize((4096, 2048), Image.LANCZOS)
    out_web.save(web_path, 'JPEG', quality=95)
    web_size = os.path.getsize(web_path) / 1048576
    print(f'     网页版 (4096x2048 JPEG): {web_path} ({web_size:.2f} MB)')

    return output_path


if __name__ == '__main__':
    cube_dir = os.path.join(os.path.dirname(__file__), 'pano_output')
    scene_name = sys.argv[1] if len(sys.argv) > 1 else '南桥头'

    if not os.path.exists(cube_dir):
        print(f'❌ 目录不存在: {cube_dir}')
        sys.exit(1)

    print(f'场景: {scene_name}')
    print(f'目录: {cube_dir}')
    cube_to_equirectangular(cube_dir, scene_name)
