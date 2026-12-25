import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type RouteTheme = 'default' | 'practice' | 'interview' | 'roadmap' | 'cert' | 'learn';

function themeForPath(pathname: string): RouteTheme {
  if (pathname.startsWith('/practice')) return 'practice';
  if (pathname.startsWith('/interview-prep')) return 'interview';
  if (pathname.startsWith('/roadmap')) return 'roadmap';
  if (pathname.startsWith('/certifications') || pathname.startsWith('/cert-exam')) return 'cert';
  if (pathname.startsWith('/learn')) return 'learn';
  return 'default';
}

const THEME_COLORS: Record<RouteTheme, { primary: number; secondary: number; grid: number }> = {
  default: { primary: 0x0071e3, secondary: 0x7b61ff, grid: 0x38bdf8 },
  learn: { primary: 0x0284c7, secondary: 0x6366f1, grid: 0x38bdf8 },
  practice: { primary: 0x00af9b, secondary: 0x2997ff, grid: 0x2dd4bf },
  interview: { primary: 0x7c3aed, secondary: 0xff375f, grid: 0xa78bfa },
  roadmap: { primary: 0x2563eb, secondary: 0x10b981, grid: 0x60a5fa },
  cert: { primary: 0x0ea5e9, secondary: 0xf59e0b, grid: 0x38bdf8 },
};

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
      58,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      120,
    );
    camera.position.set(0, 1.6, 15);

    // 1. Cyber Wave Horizon Grid
    const gridGeo = new THREE.PlaneGeometry(52, 34, 44, 28);
    gridGeo.rotateX(-Math.PI / 2.25);
    const gridPos = gridGeo.attributes.position;
    const baseY = new Float32Array(gridPos.count);
    for (let i = 0; i < gridPos.count; i++) {
      baseY[i] = gridPos.getY(i);
    }
    const gridMat = new THREE.MeshBasicMaterial({
      color: THEME_COLORS.default.grid,
      wireframe: true,
      transparent: true,
      opacity: 0.085,
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    gridMesh.position.set(0, -4.6, -4);
    scene.add(gridMesh);

    // 2. Neural Constellation Particle Field
    const particleCount = 460;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 34;
      pPositions[i * 3 + 1] = (Math.random() - 0.45) * 19;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 22 - 2;
      pSpeeds[i] = 0.25 + Math.random() * 0.75;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: THEME_COLORS.default.primary,
      size: 0.14,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // 3. Distant Floating Orbital Geometry
    const orbitGroup = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(6.8, 0.028, 12, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: THEME_COLORS.default.secondary,
      transparent: true,
      opacity: 0.13,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.set(Math.PI / 3, 0.25, 0);
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(8.6, 0.02, 12, 110),
      new THREE.MeshBasicMaterial({
        color: THEME_COLORS.default.primary,
        transparent: true,
        opacity: 0.09,
      }),
    );
    ring2.rotation.set(-Math.PI / 3.4, -0.35, 0.4);
    orbitGroup.position.set(4.5, 1.2, -9);
    orbitGroup.add(ring1, ring2);
    scene.add(orbitGroup);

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

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (hidden) return;

      const t = clock.getElapsedTime();
      const palette = THEME_COLORS[targetThemeRef.current];

      // Smoothly lerp palette transitions between routes
      cPrimary.setHex(palette.primary);
      cSecondary.setHex(palette.secondary);
      cGrid.setHex(palette.grid);
      pMat.color.lerp(cPrimary, 0.04);
      ringMat.color.lerp(cSecondary, 0.04);
      gridMat.color.lerp(cGrid, 0.04);

      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;

      camera.position.x = mouse.x * 1.15;
      camera.position.y = 1.6 - mouse.y * 0.65;
      camera.lookAt(0, 0, -4);

      // Wave deformation on cyber grid
      for (let i = 0; i < gridPos.count; i++) {
        const gx = gridPos.getX(i);
        const gz = gridPos.getZ(i);
        gridPos.setY(i, baseY[i] + Math.sin(gx * 0.28 + t * 0.9) * 0.34 + Math.cos(gz * 0.32 + t * 0.7) * 0.28);
      }
      gridPos.needsUpdate = true;

      // Subtle drift on constellation points
      particles.rotation.y = t * 0.028 + mouse.x * 0.08;
      particles.rotation.x = Math.sin(t * 0.14) * 0.04 - mouse.y * 0.05;

      ring1.rotation.z = t * 0.18;
      ring2.rotation.z = -t * 0.12;
      orbitGroup.rotation.y = Math.sin(t * 0.16) * 0.22;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      gridGeo.dispose();
      gridMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ring2.geometry.dispose();
      (ring2.material as THREE.Material).dispose();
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
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-80"
    />
  );
}
