import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type ThreeSceneVariant = 'hero' | 'learn' | 'interview' | 'practice' | 'roadmap' | 'cert';

const VARIANT_PALETTE: Record<
  ThreeSceneVariant,
  { core: number; accent: number; secondary: number; highlight: number; wire: number }
> = {
  hero: { core: 0x0f172a, accent: 0x0071e3, secondary: 0x6366f1, highlight: 0x38bdf8, wire: 0x56ccf2 },
  learn: { core: 0x0f172a, accent: 0x0ea5e9, secondary: 0x818cf8, highlight: 0x38bdf8, wire: 0x7dd3fc },
  interview: { core: 0x131126, accent: 0x7c3aed, secondary: 0xf43f5e, highlight: 0x38bdf8, wire: 0xc084fc },
  practice: { core: 0x0b1f1e, accent: 0x00af9b, secondary: 0x2563eb, highlight: 0x30d158, wire: 0x5eead4 },
  roadmap: { core: 0x0f172a, accent: 0x2563eb, secondary: 0x10b981, highlight: 0x38bdf8, wire: 0x93c5fd },
  cert: { core: 0x121826, accent: 0x0284c7, secondary: 0xf59e0b, highlight: 0x38bdf8, wire: 0xfde68a },
};

function createCodeCardTexture(title: string, lines: string[], accentCss: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    // Window header dots
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(4, 4, canvas.width - 8, 44);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(28 + idx * 22, 26, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(title, 106, 32);

    ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    lines.forEach((line, i) => {
      ctx.fillStyle = i === 0 ? accentCss : i % 2 === 1 ? '#e2e8f0' : '#7dd3fc';
      ctx.fillText(line, 28, 96 + i * 44);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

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
    const camera = new THREE.PerspectiveCamera(40, initial.w / initial.h, 0.1, 100);
    camera.position.set(0, 1.35, 8.2);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.95);
    const keyLight = new THREE.PointLight(palette.highlight, 32, 28);
    keyLight.position.set(4.5, 5, 5);
    const rimLight = new THREE.PointLight(palette.secondary, 24, 28);
    rimLight.position.set(-4.5, -2.5, 4);
    scene.add(ambient, keyLight, rimLight);

    const rig = new THREE.Group();
    scene.add(rig);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const tickCallbacks: Array<(t: number, speed: number) => void> = [];

    if (variant === 'hero') {
      // MICROPROCESSOR SILICON DIE + GOLD PINS + FLOATING COMPUTE VOXELS
      rig.rotation.set(0.45, -0.55, 0);

      const boardGeo = trackGeo(new THREE.BoxGeometry(3.5, 0.18, 3.5));
      const boardMat = trackMat(
        new THREE.MeshStandardMaterial({ color: palette.core, metalness: 0.65, roughness: 0.35 }),
      );
      const board = new THREE.Mesh(boardGeo, boardMat);
      rig.add(board);

      const boardEdges = trackGeo(new THREE.EdgesGeometry(boardGeo));
      const edgeMat = trackMat(new THREE.LineBasicMaterial({ color: palette.wire, transparent: true, opacity: 0.7 }));
      board.add(new THREE.LineSegments(boardEdges, edgeMat));

      // Raised Silicon Compute Die
      const dieGeo = trackGeo(new THREE.BoxGeometry(1.65, 0.26, 1.65));
      const dieMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: palette.accent,
          emissive: palette.accent,
          emissiveIntensity: 0.35,
          metalness: 0.8,
          roughness: 0.2,
        }),
      );
      const die = new THREE.Mesh(dieGeo, dieMat);
      die.position.y = 0.2;
      rig.add(die);

      // Gold perimeter chip pins
      const pinGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.08, 0.24));
      const pinMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.88, roughness: 0.22 }),
      );
      for (let i = -3; i <= 3; i++) {
        const offset = i * 0.42;
        const pN = new THREE.Mesh(pinGeo, pinMat);
        pN.position.set(offset, 0.02, -1.86);
        const pS = new THREE.Mesh(pinGeo, pinMat);
        pS.position.set(offset, 0.02, 1.86);
        const pE = new THREE.Mesh(pinGeo, pinMat);
        pE.rotation.y = Math.PI / 2;
        pE.position.set(1.86, 0.02, offset);
        const pW = new THREE.Mesh(pinGeo, pinMat);
        pW.rotation.y = Math.PI / 2;
        pW.position.set(-1.86, 0.02, offset);
        rig.add(pN, pS, pE, pW);
      }

      // 4 orthogonal circuit traces on die top
      const traceVerts: number[] = [];
      [-0.5, 0, 0.5].forEach((k) => {
        traceVerts.push(k, 0.34, -0.78, k, 0.34, 0.78);
        traceVerts.push(-0.78, 0.34, k, 0.78, 0.34, k);
      });
      const traceGeo = trackGeo(new THREE.BufferGeometry());
      traceGeo.setAttribute('position', new THREE.Float32BufferAttribute(traceVerts, 3));
      const traceMat = trackMat(new THREE.LineBasicMaterial({ color: palette.highlight, transparent: true, opacity: 0.85 }));
      rig.add(new THREE.LineSegments(traceGeo, traceMat));

      // Floating compute cube cluster above CPU die
      const coreVoxelGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.42, 0.42));
      const coreEdgeGeo = trackGeo(new THREE.EdgesGeometry(coreVoxelGeo));
      const coreVoxelMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: palette.secondary,
          emissive: palette.secondary,
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.78,
        }),
      );
      const floatGroup = new THREE.Group();
      floatGroup.position.y = 1.28;
      rig.add(floatGroup);

      const offsets: Array<[number, number, number]> = [
        [0, 0, 0],
        [-0.65, 0.2, -0.35],
        [0.65, -0.1, 0.35],
        [0.2, 0.52, -0.45],
      ];
      const cubes = offsets.map(([x, y, z]) => {
        const m = new THREE.Mesh(coreVoxelGeo, coreVoxelMat);
        m.position.set(x, y, z);
        m.add(new THREE.LineSegments(coreEdgeGeo, edgeMat));
        floatGroup.add(m);
        return m;
      });

      tickCallbacks.push((t, spd) => {
        rig.rotation.y = -0.55 + Math.sin(t * 0.45) * 0.35;
        floatGroup.rotation.y = t * 0.55 * spd;
        cubes.forEach((c, idx) => {
          c.position.y = offsets[idx][1] + Math.sin(t * 1.8 + idx) * 0.14;
          c.rotation.x = t * 0.7 * spd;
        });
      });
    } else if (variant === 'learn') {
      // 3D MODULAR IDE CODE BLADES STACK
      const cardsData = [
        {
          title: 'pipeline.py',
          lines: ['def transform(batch):', '  dag = build_graph(batch)', '  return optimize(dag)'],
          accent: '#38bdf8',
          pos: [-0.55, 0.42, -0.65] as [number, number, number],
          rotY: -0.22,
        },
        {
          title: 'analytics.sql',
          lines: ['SELECT role, COUNT(*)', 'FROM career_paths', 'WHERE target = 2027;'],
          accent: '#a78bfa',
          pos: [0.45, -0.15, 0.15] as [number, number, number],
          rotY: -0.12,
        },
        {
          title: 'engine.rs',
          lines: ['pub fn solve(n: usize) {', '  // O(log n) verified', '}'],
          accent: '#34d399',
          pos: [0.05, 0.18, 0.9] as [number, number, number],
          rotY: 0.06,
        },
      ];

      const cardGeo = trackGeo(new THREE.BoxGeometry(2.9, 1.75, 0.08));
      const frameGeo = trackGeo(new THREE.EdgesGeometry(cardGeo));
      const frameMat = trackMat(new THREE.LineBasicMaterial({ color: palette.wire, transparent: true, opacity: 0.7 }));
      const sideMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 }));

      const cardMeshes = cardsData.map((cfg) => {
        const tex = createCodeCardTexture(cfg.title, cfg.lines, cfg.accent);
        textures.push(tex);
        const faceMat = trackMat(new THREE.MeshBasicMaterial({ map: tex }));
        const mesh = new THREE.Mesh(cardGeo, [sideMat, sideMat, sideMat, sideMat, faceMat, sideMat]);
        mesh.position.set(...cfg.pos);
        mesh.rotation.y = cfg.rotY;
        mesh.add(new THREE.LineSegments(frameGeo, frameMat));
        rig.add(mesh);
        return { mesh, baseY: cfg.pos[1], baseZ: cfg.pos[2] };
      });

      tickCallbacks.push((t, spd) => {
        rig.rotation.y = Math.sin(t * 0.45) * 0.25;
        cardMeshes.forEach((item, i) => {
          item.mesh.position.y = item.baseY + Math.sin(t * 1.4 * spd + i * 1.3) * 0.13;
        });
      });
    } else if (variant === 'practice') {
      // 3x3x3 ALGORITHMIC TENSOR MATRIX CUBE
      const subGeo = trackGeo(new THREE.BoxGeometry(0.66, 0.66, 0.66));
      const subEdgeGeo = trackGeo(new THREE.EdgesGeometry(subGeo));
      const edgeMat = trackMat(new THREE.LineBasicMaterial({ color: palette.wire, transparent: true, opacity: 0.78 }));
      const matA = trackMat(
        new THREE.MeshStandardMaterial({
          color: palette.accent,
          emissive: palette.accent,
          emissiveIntensity: 0.25,
          metalness: 0.7,
          roughness: 0.2,
          transparent: true,
          opacity: 0.85,
        }),
      );
      const matB = trackMat(
        new THREE.MeshStandardMaterial({
          color: palette.secondary,
          emissive: palette.secondary,
          emissiveIntensity: 0.28,
          metalness: 0.7,
          roughness: 0.2,
          transparent: true,
          opacity: 0.85,
        }),
      );

      const matrixGroup = new THREE.Group();
      rig.add(matrixGroup);
      const topLayer = new THREE.Group();
      const midLayer = new THREE.Group();
      const botLayer = new THREE.Group();
      matrixGroup.add(topLayer, midLayer, botLayer);

      const voxels: Array<{ mesh: THREE.Mesh; bx: number; by: number; bz: number }> = [];
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            const m = new THREE.Mesh(subGeo, (x + y + z) % 2 === 0 ? matA : matB);
            m.position.set(x * 0.84, y * 0.84, z * 0.84);
            m.add(new THREE.LineSegments(subEdgeGeo, edgeMat));
            if (y === 1) topLayer.add(m);
            else if (y === 0) midLayer.add(m);
            else botLayer.add(m);
            voxels.push({ mesh: m, bx: x * 0.84, by: y * 0.84, bz: z * 0.84 });
          }
        }
      }

      tickCallbacks.push((t, spd) => {
        matrixGroup.rotation.y = t * 0.38 * spd;
        matrixGroup.rotation.x = 0.35 + Math.sin(t * 0.5) * 0.16;
        const pulse = 1 + Math.sin(t * 1.6) * 0.12;
        voxels.forEach((v) => {
          v.mesh.position.set(v.bx * pulse, v.by * pulse, v.bz * pulse);
        });
        topLayer.rotation.y = Math.sin(t * 0.85 * spd) * 0.45;
        botLayer.rotation.y = -Math.sin(t * 0.85 * spd) * 0.45;
      });
    } else if (variant === 'interview') {
      // DISTRIBUTED SYSTEM ARCHITECTURE: GATEWAY -> 3 MICROSERVICES -> 2 SHARDED DBS
      const edgeMat = trackMat(new THREE.LineBasicMaterial({ color: palette.wire, transparent: true, opacity: 0.78 }));
      const pipeMat = trackMat(new THREE.LineBasicMaterial({ color: palette.highlight, transparent: true, opacity: 0.55 }));

      // API Gateway / Load Balancer
      const lbGeo = trackGeo(new THREE.BoxGeometry(1.6, 0.5, 0.9));
      const lbMat = trackMat(
        new THREE.MeshStandardMaterial({ color: palette.accent, emissive: palette.accent, emissiveIntensity: 0.3, metalness: 0.65 }),
      );
      const lb = new THREE.Mesh(lbGeo, lbMat);
      lb.position.set(0, 1.55, 0);
      lb.add(new THREE.LineSegments(trackGeo(new THREE.EdgesGeometry(lbGeo)), edgeMat));
      rig.add(lb);

      // 3 Microservice Compute Nodes
      const svcGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.65, 0.82));
      const svcEdge = trackGeo(new THREE.EdgesGeometry(svcGeo));
      const svcMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: palette.secondary, emissiveIntensity: 0.22, metalness: 0.7 }),
      );
      const svcXs = [-1.65, 0, 1.65];
      svcXs.forEach((x) => {
        const svc = new THREE.Mesh(svcGeo, svcMat);
        svc.position.set(x, 0.15, 0);
        svc.add(new THREE.LineSegments(svcEdge, edgeMat));
        rig.add(svc);
      });

      // 2 Sharded Database Cylinder Stacks
      const dbGeo = trackGeo(new THREE.CylinderGeometry(0.62, 0.62, 0.85, 16));
      const dbEdge = trackGeo(new THREE.EdgesGeometry(dbGeo));
      const dbMat = trackMat(
        new THREE.MeshStandardMaterial({ color: palette.highlight, emissive: palette.accent, emissiveIntensity: 0.25, metalness: 0.65 }),
      );
      const dbXs = [-1.05, 1.05];
      dbXs.forEach((x) => {
        const db = new THREE.Mesh(dbGeo, dbMat);
        db.position.set(x, -1.38, 0);
        db.add(new THREE.LineSegments(dbEdge, edgeMat));
        rig.add(db);
      });

      // Orthogonal Fiber-Optic Topology Links
      const links: Array<[THREE.Vector3, THREE.Vector3]> = [
        [new THREE.Vector3(0, 1.3, 0), new THREE.Vector3(-1.65, 0.48, 0)],
        [new THREE.Vector3(0, 1.3, 0), new THREE.Vector3(0, 0.48, 0)],
        [new THREE.Vector3(0, 1.3, 0), new THREE.Vector3(1.65, 0.48, 0)],
        [new THREE.Vector3(-1.65, -0.18, 0), new THREE.Vector3(-1.05, -0.95, 0)],
        [new THREE.Vector3(0, -0.18, 0), new THREE.Vector3(-1.05, -0.95, 0)],
        [new THREE.Vector3(0, -0.18, 0), new THREE.Vector3(1.05, -0.95, 0)],
        [new THREE.Vector3(1.65, -0.18, 0), new THREE.Vector3(1.05, -0.95, 0)],
      ];
      const linkVerts: number[] = [];
      links.forEach(([a, b]) => linkVerts.push(a.x, a.y, a.z, b.x, b.y, b.z));
      const linkGeo = trackGeo(new THREE.BufferGeometry());
      linkGeo.setAttribute('position', new THREE.Float32BufferAttribute(linkVerts, 3));
      rig.add(new THREE.LineSegments(linkGeo, pipeMat));

      // Live Data Packets Flowing Between Services
      const pktGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.16, 0.16));
      const pktMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      const packets = links.map(([a, b], idx) => {
        const m = new THREE.Mesh(pktGeo, pktMat);
        rig.add(m);
        return { mesh: m, a, b, phase: idx * 0.19 };
      });

      tickCallbacks.push((t, spd) => {
        rig.rotation.y = Math.sin(t * 0.5) * 0.35;
        packets.forEach((p) => {
          const u = (t * 0.75 * spd + p.phase) % 1;
          p.mesh.position.lerpVectors(p.a, p.b, u);
        });
      });
    } else if (variant === 'roadmap') {
      // ASCENDING 3D DAG SKILL GRAPH / PIPELINE
      const hexGeo = trackGeo(new THREE.CylinderGeometry(0.45, 0.45, 0.24, 6));
      const hexEdge = trackGeo(new THREE.EdgesGeometry(hexGeo));
      const edgeMat = trackMat(new THREE.LineBasicMaterial({ color: palette.wire, transparent: true, opacity: 0.85 }));
      const activeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: palette.accent, emissive: palette.accent, emissiveIntensity: 0.35, metalness: 0.7 }),
      );
      const peakMat = trackMat(
        new THREE.MeshStandardMaterial({ color: palette.secondary, emissive: palette.secondary, emissiveIntensity: 0.45, metalness: 0.75 }),
      );

      const coords: Array<[number, number, number]> = [
        [-1.85, -1.25, 0.3],
        [-0.75, -0.45, -0.35],
        [-0.55, -0.45, 0.65],
        [0.65, 0.42, 0.15],
        [1.78, 1.32, -0.15],
      ];

      const nodes = coords.map((pos, i) => {
        const m = new THREE.Mesh(hexGeo, i === coords.length - 1 ? peakMat : activeMat);
        m.position.set(...pos);
        m.add(new THREE.LineSegments(hexEdge, edgeMat));
        rig.add(m);
        return m;
      });

      const dagEdges: Array<[number, number]> = [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
        [3, 4],
      ];
      const dagVerts: number[] = [];
      dagEdges.forEach(([i, j]) => dagVerts.push(...coords[i], ...coords[j]));
      const lineGeo = trackGeo(new THREE.BufferGeometry());
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(dagVerts, 3));
      rig.add(new THREE.LineSegments(lineGeo, edgeMat));

      const pulseGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.18, 0.18));
      const pulseMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x34d399 }));
      const pulses = dagEdges.map(([i, j], idx) => {
        const m = new THREE.Mesh(pulseGeo, pulseMat);
        rig.add(m);
        return { mesh: m, a: new THREE.Vector3(...coords[i]), b: new THREE.Vector3(...coords[j]), offset: idx * 0.22 };
      });

      tickCallbacks.push((t, spd) => {
        rig.rotation.y = Math.sin(t * 0.45) * 0.38;
        nodes.forEach((n, idx) => {
          n.rotation.y = t * 0.45 * spd + idx * 0.4;
        });
        pulses.forEach((p) => {
          const u = (t * 0.65 * spd + p.offset) % 1;
          p.mesh.position.lerpVectors(p.a, p.b, u);
        });
      });
    } else {
      // CERT: CRYPTOGRAPHIC HEX SECURITY CHIP + VERIFIED VAULT PLATES
      const hexCoreGeo = trackGeo(new THREE.CylinderGeometry(1.38, 1.38, 0.32, 6));
      const hexEdge = trackGeo(new THREE.EdgesGeometry(hexCoreGeo));
      const edgeMat = trackMat(new THREE.LineBasicMaterial({ color: palette.wire, transparent: true, opacity: 0.85 }));
      const hexMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: palette.accent,
          emissive: palette.accent,
          emissiveIntensity: 0.32,
          metalness: 0.8,
          roughness: 0.2,
        }),
      );

      const coreHex = new THREE.Mesh(hexCoreGeo, hexMat);
      coreHex.rotation.x = Math.PI / 2;
      coreHex.add(new THREE.LineSegments(hexEdge, edgeMat));
      rig.add(coreHex);

      // Stepped Server Vault Plates Behind
      const plateGeo = trackGeo(new THREE.BoxGeometry(2.35, 2.35, 0.14));
      const plateEdge = trackGeo(new THREE.EdgesGeometry(plateGeo));
      const plateMat = trackMat(
        new THREE.MeshStandardMaterial({ color: palette.core, metalness: 0.72, roughness: 0.25, transparent: true, opacity: 0.86 }),
      );
      const frontFrame = new THREE.Mesh(plateGeo, plateMat);
      frontFrame.position.z = -0.48;
      frontFrame.add(new THREE.LineSegments(plateEdge, edgeMat));

      const backFrame = new THREE.Mesh(plateGeo, plateMat);
      backFrame.position.z = -0.92;
      backFrame.rotation.z = Math.PI / 4;
      backFrame.add(new THREE.LineSegments(plateEdge, edgeMat));

      rig.add(frontFrame, backFrame);

      // Gold Certified Key Seal Prism on Center
      const sealGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.68, 0.42));
      const sealMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: palette.secondary,
          emissive: palette.secondary,
          emissiveIntensity: 0.4,
          metalness: 0.85,
          roughness: 0.2,
        }),
      );
      const seal = new THREE.Mesh(sealGeo, sealMat);
      seal.position.z = 0.22;
      seal.add(new THREE.LineSegments(trackGeo(new THREE.EdgesGeometry(sealGeo)), edgeMat));
      rig.add(seal);

      tickCallbacks.push((t, spd) => {
        rig.rotation.y = Math.sin(t * 0.45) * 0.35;
        coreHex.rotation.z = t * 0.28 * spd;
        seal.rotation.z = -t * 0.55 * spd;
        backFrame.rotation.z = Math.PI / 4 + Math.sin(t * 0.4) * 0.18;
      });
    }

    const ptr = { x: 0, y: 0, boost: 0 };
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      ptr.y = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    const onDown = () => {
      ptr.boost = 1.35;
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

      tickCallbacks.forEach((cb) => cb(t, speedMult));

      const baseRotX = variant === 'hero' ? 0.42 : 0.08;
      rig.position.y = Math.sin(t * 1.1) * 0.08;
      rig.rotation.x += (baseRotX + ptr.y * 0.25 - rig.rotation.x) * 0.05;
      camera.position.x += (ptr.x * 0.65 - camera.position.x) * 0.05;

      renderer.render(scene, camera);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onDown);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((tex) => tex.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return <div ref={hostRef} className={`h-full w-full select-none ${className}`} aria-hidden="true" />;
}
