import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type RouteTheme = 'default' | 'practice' | 'interview' | 'roadmap' | 'cert' | 'learn';

function themeForPath(pathname: string): RouteTheme {
  if (pathname.startsWith('/practice')) return 'practice';
  if (pathname.startsWith('/interview-prep')) return 'interview';
  if (pathname.startsWith('/roadmap')) return 'roadmap';
  if (pathname.startsWith('/certifications') || pathname.startsWith('/cert-exam')) return 'cert';
  if (pathname.startsWith('/learn') || pathname.startsWith('/my-learning')) return 'learn';
  return 'default';
}

const THEME_COLORS: Record<RouteTheme, { primary: number; secondary: number; grid: number }> = {
  default: { primary: 0x0071e3, secondary: 0x6366f1, grid: 0x38bdf8 },
  learn: { primary: 0x0284c7, secondary: 0x7c3aed, grid: 0x38bdf8 },
  practice: { primary: 0x00af9b, secondary: 0x2563eb, grid: 0x2dd4bf },
  interview: { primary: 0x7c3aed, secondary: 0xe11d48, grid: 0xa78bfa },
  roadmap: { primary: 0x2563eb, secondary: 0x10b981, grid: 0x60a5fa },
  cert: { primary: 0x0284c7, secondary: 0xd97706, grid: 0x38bdf8 },
};

const CODE_TOKENS = [
  '{ }',
  '</>',
  '=>',
  'O(log n)',
  'SELECT',
  '0x1F',
  'async',
  'git',
  'K8s',
  'SQL',
  'Rust',
  '[i]',
];

function createTokenTexture(label: string, hexColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '700 34px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = hexColor;
    ctx.fillText(label, 128, 48);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function ThreeAmbientField({ pathname }: { pathname: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetThemeRef = useRef<RouteTheme>('default');

  useEffect(() => {
    targetThemeRef.current = themeForPath(pathname);
  }, [pathname]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      120,
    );
    camera.position.set(0, 3.2, 16);

    // 1. Orthogonal Silicon PCB Motherboard Plane (flat technical grid + diagonal 45-deg traces)
    const traceVertices: number[] = [];
    const extentX = 28;
    const extentZ = 20;
    const step = 2.0;

    for (let x = -extentX; x <= extentX; x += step) {
      traceVertices.push(x, 0, -extentZ, x, 0, extentZ);
    }
    for (let z = -extentZ; z <= extentZ; z += step) {
      traceVertices.push(-extentX, 0, z, extentX, 0, z);
    }
    // Add crisp 45-degree PCB trace segments + corner chamfers
    for (let i = -5; i <= 5; i++) {
      const bx = i * 4;
      const bz = ((i * 3) % 6) * 2;
      traceVertices.push(bx, 0.02, bz, bx + 2, 0.02, bz + 2);
      traceVertices.push(bx + 2, 0.02, bz + 2, bx + 6, 0.02, bz + 2);
    }

    const pcbGeo = new THREE.BufferGeometry();
    pcbGeo.setAttribute('position', new THREE.Float32BufferAttribute(traceVertices, 3));
    const pcbMat = new THREE.LineBasicMaterial({
      color: THEME_COLORS.default.grid,
      transparent: true,
      opacity: 0.14,
    });
    const pcbLines = new THREE.LineSegments(pcbGeo, pcbMat);
    pcbLines.position.set(0, -4.4, -5);
    scene.add(pcbLines);

    // 2. Streaming Square Data Packets (InstancedMesh gliding along X & Z chip buses)
    const packetCount = 84;
    const packetGeo = new THREE.BoxGeometry(0.18, 0.08, 0.36);
    const packetMat = new THREE.MeshBasicMaterial({
      color: THEME_COLORS.default.primary,
      transparent: true,
      opacity: 0.55,
    });
    const packetsMesh = new THREE.InstancedMesh(packetGeo, packetMat, packetCount);
    packetsMesh.position.copy(pcbLines.position);
    scene.add(packetsMesh);

    const packetMeta = Array.from({ length: packetCount }, (_, idx) => {
      const axis: 'x' | 'z' = idx % 2 === 0 ? 'x' : 'z';
      const lane = (Math.floor(Math.random() * 19) - 9) * step;
      const offset = (Math.random() - 0.5) * 40;
      const speed = (2.4 + Math.random() * 3.8) * (Math.random() > 0.5 ? 1 : -1);
      return { axis, lane, offset, speed };
    });

    // 3. Isometric Micro-Compute Voxels (floating lightweight wireframe cubes in background depth)
    const voxelCount = 26;
    const voxelGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.75, 0.75, 0.75));
    const voxelMat = new THREE.LineBasicMaterial({
      color: THEME_COLORS.default.secondary,
      transparent: true,
      opacity: 0.18,
    });
    const voxelGroup = new THREE.Group();
    const voxelSeeds: Array<{ mesh: THREE.LineSegments; bx: number; by: number; bz: number; phase: number; spd: number }> = [];
    for (let i = 0; i < voxelCount; i++) {
      const seg = new THREE.LineSegments(voxelGeo, voxelMat);
      const bx = (Math.random() - 0.5) * 28;
      const by = (Math.random() - 0.3) * 11;
      const bz = -4 - Math.random() * 14;
      const s = 0.55 + Math.random() * 0.95;
      seg.scale.setScalar(s);
      seg.position.set(bx, by, bz);
      voxelGroup.add(seg);
      voxelSeeds.push({ mesh: seg, bx, by, bz, phase: Math.random() * Math.PI * 2, spd: 0.4 + Math.random() * 0.6 });
    }
    scene.add(voxelGroup);

    // 4. Floating Crisp Code & CLI Syntax Glyphs (CanvasTexture sprites)
    const tokenTextures: THREE.CanvasTexture[] = [];
    const tokenMaterials: THREE.SpriteMaterial[] = [];
    const tokenSprites: Array<{ sprite: THREE.Sprite; bx: number; by: number; bz: number; drift: number; phase: number }> = [];

    for (let i = 0; i < 18; i++) {
      const token = CODE_TOKENS[i % CODE_TOKENS.length];
      const tex = createTokenTexture(token, i % 2 === 0 ? '#0284c7' : '#6366f1');
      tokenTextures.push(tex);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      });
      tokenMaterials.push(mat);
      const sprite = new THREE.Sprite(mat);
      const bx = (Math.random() - 0.5) * 26;
      const by = (Math.random() - 0.45) * 12;
      const bz = -3 - Math.random() * 12;
      sprite.position.set(bx, by, bz);
      sprite.scale.set(2.1, 0.78, 1);
      scene.add(sprite);
      tokenSprites.push({
        sprite,
        bx,
        by,
        bz,
        drift: 0.22 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      mouse.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let hidden = document.hidden;
    const onVisibility = () => {
      hidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const cPrimary = new THREE.Color(THEME_COLORS.default.primary);
    const cSecondary = new THREE.Color(THEME_COLORS.default.secondary);
    const cGrid = new THREE.Color(THEME_COLORS.default.grid);
    const dummy = new THREE.Object3D();

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (hidden) return;

      const t = clock.getElapsedTime();
      const palette = THEME_COLORS[targetThemeRef.current];

      cPrimary.setHex(palette.primary);
      cSecondary.setHex(palette.secondary);
      cGrid.setHex(palette.grid);
      packetMat.color.lerp(cPrimary, 0.05);
      voxelMat.color.lerp(cSecondary, 0.05);
      pcbMat.color.lerp(cGrid, 0.05);

      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;

      camera.position.x = mouse.x * 1.1;
      camera.position.y = 3.2 - mouse.y * 0.55;
      camera.lookAt(0, -0.8, -5);

      // Move square packets smoothly along the orthogonal PCB tracks
      for (let i = 0; i < packetCount; i++) {
        const m = packetMeta[i];
        const travelRange = m.axis === 'x' ? extentX : extentZ;
        const span = travelRange * 2;
        const raw = ((m.offset + t * m.speed) % span + span) % span - travelRange;

        if (m.axis === 'x') {
          dummy.position.set(raw, 0.05, m.lane);
          dummy.rotation.set(0, Math.PI / 2, 0);
        } else {
          dummy.position.set(m.lane, 0.05, raw);
          dummy.rotation.set(0, 0, 0);
        }
        dummy.updateMatrix();
        packetsMesh.setMatrixAt(i, dummy.matrix);
      }
      packetsMesh.instanceMatrix.needsUpdate = true;

      // Subtle quantized rotation on isometric code voxels
      for (const v of voxelSeeds) {
        v.mesh.position.y = v.by + Math.sin(t * v.spd + v.phase) * 0.35;
        v.mesh.rotation.x = t * 0.25 * v.spd;
        v.mesh.rotation.y = t * 0.35 * v.spd;
      }

      // Gentle vertical stream of tech tokens
      for (const ts of tokenSprites) {
        const yLoop = ((ts.by + t * ts.drift + 8) % 16) - 8;
        ts.sprite.position.set(ts.bx + Math.sin(t * 0.4 + ts.phase) * 0.25, yLoop, ts.bz);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      pcbGeo.dispose();
      pcbMat.dispose();
      packetGeo.dispose();
      packetMat.dispose();
      voxelGeo.dispose();
      voxelMat.dispose();
      tokenTextures.forEach((tex) => tex.dispose());
      tokenMaterials.forEach((mat) => mat.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-75"
    />
  );
}
