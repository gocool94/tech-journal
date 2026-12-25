import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type ThreeSceneVariant = 'hero' | 'learn' | 'interview' | 'practice' | 'roadmap' | 'cert';

const VARIANT_PALETTE: Record<
  ThreeSceneVariant,
  { core: number; wire: number; ringA: number; ringB: number; particles: number }
> = {
  hero: { core: 0x0a84ff, wire: 0x56ccf2, ringA: 0x7b61ff, ringB: 0x30d158, particles: 0x38bdf8 },
  learn: { core: 0x0071e3, wire: 0x60a5fa, ringA: 0x38bdf8, ringB: 0x818cf8, particles: 0x7dd3fc },
  interview: { core: 0x7c3aed, wire: 0xe879f9, ringA: 0xff375f, ringB: 0x38bdf8, particles: 0xc084fc },
  practice: { core: 0x00af9b, wire: 0x30d158, ringA: 0x2997ff, ringB: 0x34d399, particles: 0x5eead4 },
  roadmap: { core: 0x2563eb, wire: 0x38bdf8, ringA: 0x10b981, ringB: 0xa78bfa, particles: 0x93c5fd },
  cert: { core: 0x0284c7, wire: 0xfbbf24, ringA: 0x38bdf8, ringB: 0xf59e0b, particles: 0xfde68a },
};

export default function ThreeHeroShowcase({
  variant = 'hero',
  className = '',
}: {
  variant?: ThreeSceneVariant;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const palette = VARIANT_PALETTE[variant];
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const getSize = () => ({
      w: Math.max(120, host.clientWidth),
      h: Math.max(120, host.clientHeight),
    });

    const initial = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initial.w, initial.h);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, initial.w / initial.h, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    // Lighting for sleek iridescent metallic reflections
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    const keyLight = new THREE.PointLight(palette.wire, 28, 25);
    keyLight.position.set(4, 4, 5);
    const rimLight = new THREE.PointLight(palette.ringA, 22, 25);
    rimLight.position.set(-4, -3, 3);
    scene.add(ambient, keyLight, rimLight);

    const rig = new THREE.Group();
    scene.add(rig);

    // Inner glowing faceted crystal / torus knot core
    const coreGeo =
      variant === 'interview'
        ? new THREE.OctahedronGeometry(1.38, 1)
        : variant === 'practice'
          ? new THREE.TorusKnotGeometry(0.95, 0.28, 96, 18)
          : new THREE.IcosahedronGeometry(1.32, 1);

    const coreMat = new THREE.MeshStandardMaterial({
      color: palette.core,
      emissive: palette.core,
      emissiveIntensity: 0.28,
      metalness: 0.72,
      roughness: 0.22,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rig.add(coreMesh);

    // Outer holographic wireframe cage
    const cageGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: palette.wire,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    rig.add(cageMesh);

    // Orbital Gyroscope Rings + Nodes
    const ringAGeo = new THREE.TorusGeometry(2.38, 0.025, 14, 96);
    const ringAMat = new THREE.MeshBasicMaterial({
      color: palette.ringA,
      transparent: true,
      opacity: 0.65,
    });
    const ringA = new THREE.Mesh(ringAGeo, ringAMat);
    ringA.rotation.set(Math.PI / 3, 0.35, 0);

    const ringBGeo = new THREE.TorusGeometry(2.75, 0.02, 14, 96);
    const ringBMat = new THREE.MeshBasicMaterial({
      color: palette.ringB,
      transparent: true,
      opacity: 0.52,
    });
    const ringB = new THREE.Mesh(ringBGeo, ringBMat);
    ringB.rotation.set(-Math.PI / 2.7, -0.45, 0.2);

    // Orbiting satellite nodes
    const satGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const satMatA = new THREE.MeshBasicMaterial({ color: palette.wire });
    const satMatB = new THREE.MeshBasicMaterial({ color: palette.ringB });
    const sat1 = new THREE.Mesh(satGeo, satMatA);
    sat1.position.set(2.38, 0, 0);
    ringA.add(sat1);

    const sat2 = new THREE.Mesh(satGeo, satMatB);
    sat2.position.set(-2.75, 0, 0);
    ringB.add(sat2);

    rig.add(ringA, ringB);

    // Local micro-particles around core
    const dotCount = 120;
    const dotPos = new Float32Array(dotCount * 3);
    for (let i = 0; i < dotCount; i++) {
      const r = 2.1 + Math.random() * 1.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      dotPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      dotPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      dotPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
    const dotMat = new THREE.PointsMaterial({
      color: palette.particles,
      size: 0.065,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const dotCloud = new THREE.Points(dotGeo, dotMat);
    rig.add(dotCloud);

    const ptr = { x: 0, y: 0, boost: 0 };
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      ptr.y = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    const onDown = () => {
      ptr.boost = 1.4;
    };
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerdown', onDown, { passive: true });

    const ro = new ResizeObserver(() => {
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(host);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let rafId = 0;

    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      if (document.hidden) return;

      const t = clock.getElapsedTime();
      ptr.boost *= 0.94;
      const speedMult = reducedMotion ? 0.15 : 1 + ptr.boost;

      coreMesh.rotation.y = t * 0.42 * speedMult;
      coreMesh.rotation.x = Math.sin(t * 0.5) * 0.28;

      cageMesh.rotation.y = -t * 0.25 * speedMult;
      cageMesh.rotation.z = t * 0.18;

      ringA.rotation.z = t * 0.65 * speedMult;
      ringB.rotation.z = -t * 0.48 * speedMult;

      dotCloud.rotation.y = t * 0.14;
      dotCloud.rotation.x = -t * 0.08;

      rig.rotation.y += (ptr.x * 0.45 - rig.rotation.y) * 0.06;
      rig.rotation.x += (ptr.y * 0.35 - rig.rotation.x) * 0.06;

      renderer.render(scene, camera);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onDown);
      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ringAGeo.dispose();
      ringAMat.dispose();
      ringBGeo.dispose();
      ringBMat.dispose();
      satGeo.dispose();
      satMatA.dispose();
      satMatB.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return <div ref={hostRef} className={`h-full w-full select-none ${className}`} aria-hidden="true" />;
}
