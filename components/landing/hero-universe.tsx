"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";

type HeroUniverseProps = {
  isVisible: boolean;
  progressRef: RefObject<number>;
  reducedMotion: boolean;
};

/**
 * A self-contained Three.js scene for the StudyMate AI landing-page hero.
 * Place this file beside hero-universe-loader.tsx (it is imported as
 * `./hero-universe`). All objects are built from geometry, so no 3D assets
 * or external image URLs are required.
 */
export default function HeroUniverse({
  isVisible,
  progressRef,
  reducedMotion,
}: HeroUniverseProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(isVisible);
  const reducedMotionRef = useRef(reducedMotion);

  useEffect(() => {
    visibleRef.current = isVisible;
  }, [isVisible]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const isSmallScreen = window.matchMedia("(max-width: 639px)").matches;
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSmallScreen,
        powerPreference: isSmallScreen ? "low-power" : "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 100);
    camera.position.set(0, 0, 11.8);

    scene.add(new THREE.AmbientLight(0x9bb8ff, 1.15));

    const keyLight = new THREE.DirectionalLight(0xb9d7ff, 2.2);
    keyLight.position.set(-3, 5, 7);
    scene.add(keyLight);

    const violetLight = new THREE.PointLight(0x8655ff, 28, 12, 2);
    violetLight.position.set(1.5, 1.8, 2.5);
    scene.add(violetLight);

    const cyanLight = new THREE.PointLight(0x25d9ff, 18, 10, 2);
    cyanLight.position.set(-3, -1, 2);
    scene.add(cyanLight);

    const universe = new THREE.Group();
    scene.add(universe);

    const isSmallScreen = window.matchMedia("(max-width: 639px)").matches;

    const brain = createGlowingBrain();
    brain.position.set(0.15, 1.35, 0.35);
    universe.add(brain);

    const book = createOpenBook();
    book.position.set(-0.12, -0.92, 0.2);
    universe.add(book);

    const atom = createAtom();
    atom.position.set(2.25, 0.18, 0.15);
    universe.add(atom);

    const graduationCap = createGraduationCap();
    graduationCap.position.set(-2.35, 0.45, -0.15);
    universe.add(graduationCap);

    const studyCardLeft = createStudyCard(0x7c8cff);
    studyCardLeft.position.set(-2.45, -1.05, 0.25);
    studyCardLeft.rotation.set(0.12, 0.2, 0.12);
    universe.add(studyCardLeft);

    const studyCardRight = createStudyCard(0x33d8f5);
    studyCardRight.position.set(2.45, -1.18, -0.15);
    studyCardRight.rotation.set(-0.12, -0.25, -0.16);
    universe.add(studyCardRight);

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(3.1, 0.009, 6, 160),
      new THREE.MeshBasicMaterial({
        color: 0x6b8dff,
        transparent: true,
        opacity: 0.3,
      }),
    );
    orbit.rotation.set(1.12, 0.12, -0.18);
    universe.add(orbit);

    const orbitInner = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.006, 6, 140),
      new THREE.MeshBasicMaterial({
        color: 0x37dfff,
        transparent: true,
        opacity: 0.2,
      }),
    );
    orbitInner.rotation.set(0.92, -0.28, 0.32);
    universe.add(orbitInner);

    const stars = createStarField(isSmallScreen);
    scene.add(stars);

    let isMobileLayout = isSmallScreen;

    const resize = () => {
      const width = Math.max(mount.clientWidth, 1);
      const height = Math.max(mount.clientHeight, 1);
      const mobile = width < 640;
      const compact = width < 390;
      isMobileLayout = mobile;

      camera.aspect = width / height;
      camera.fov = mobile ? 43 : 42;
      camera.position.set(0, 0, mobile ? (compact ? 12.2 : 11.9) : 11.8);
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, mobile ? (compact ? 1 : 1.15) : 1.5),
      );
      renderer.setSize(width, height);

      // Keep the main learning objects large, centered, and fully visible on phones.
      brain.position.set(0.15, mobile ? 1.22 : 1.35, 0.35);
      brain.scale.setScalar(mobile ? (compact ? 1.13 : 1.17) : 1);
      book.position.set(-0.12, mobile ? -0.82 : -0.92, 0.2);
      book.scale.setScalar(mobile ? 1.13 : 1);

      atom.position.set(mobile ? 1.42 : 2.25, mobile ? 0.08 : 0.18, 0.15);
      atom.scale.setScalar(mobile ? 0.88 : 1);
      graduationCap.position.set(mobile ? -1.52 : -2.35, mobile ? 0.28 : 0.45, -0.15);
      graduationCap.scale.setScalar(mobile ? 0.9 : 1);
      studyCardLeft.position.set(mobile ? -1.88 : -2.45, -1.05, 0.25);
      studyCardRight.position.set(mobile ? 1.88 : 2.45, -1.18, -0.15);
      studyCardLeft.visible = !mobile;
      studyCardRight.visible = !mobile;

      orbit.scale.setScalar(mobile ? 0.78 : 1);
      orbitInner.scale.setScalar(mobile ? 0.78 : 1);
      universe.scale.setScalar(mobile ? (compact ? 0.91 : 0.95) : 1);
      universe.position.set(mobile ? 0 : 0.08, mobile ? -0.1 : -0.08, 0);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    window.addEventListener("resize", resize);
    resize();

    const clock = new THREE.Clock();
    let animationFrame = 0;
    let smoothedProgress = 0;

    const animate = () => {
      animationFrame = window.requestAnimationFrame(animate);
      if (!visibleRef.current) return;

      const elapsed = clock.getElapsedTime();
      const targetProgress = THREE.MathUtils.clamp(progressRef.current ?? 0, 0, 1);
      smoothedProgress += (targetProgress - smoothedProgress) * 0.035;

      if (!reducedMotionRef.current) {
        brain.rotation.y = Math.sin(elapsed * 0.48) * 0.11 + smoothedProgress * 0.16;
        brain.rotation.z = Math.sin(elapsed * 0.65) * 0.035;
        brain.position.y = (isMobileLayout ? 1.22 : 1.35) + Math.sin(elapsed * 0.9) * 0.06;
        book.rotation.y = Math.sin(elapsed * 0.34) * 0.055 + smoothedProgress * 0.18;
        book.rotation.x = -0.16 + Math.sin(elapsed * 0.5) * 0.018;
        atom.rotation.y = elapsed * 0.38;
        atom.rotation.z = Math.sin(elapsed * 0.55) * 0.12;
        graduationCap.rotation.y = Math.sin(elapsed * 0.42) * 0.12;
        studyCardLeft.position.y = -1.05 + Math.sin(elapsed * 0.8) * 0.08;
        studyCardRight.position.y = -1.18 + Math.sin(elapsed * 0.72 + 1) * 0.08;
        orbit.rotation.z = -0.18 + elapsed * 0.025;
        orbitInner.rotation.y = -0.28 + Math.sin(elapsed * 0.25) * 0.08;
        violetLight.intensity = 25 + Math.sin(elapsed * 1.3) * 4;
        cyanLight.intensity = 16 + Math.sin(elapsed * 1.1 + 1) * 3;
      }

      universe.rotation.y = smoothedProgress * 0.1;
      renderer.render(scene, camera);
    };

    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progressRef]);

  return <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />;
}

function createOpenBook() {
  const group = new THREE.Group();

  const coverMaterial = new THREE.MeshStandardMaterial({
    color: 0x172b64,
    metalness: 0.48,
    roughness: 0.34,
  });
  const pageBlockMaterial = new THREE.MeshStandardMaterial({
    color: 0xdce8ff,
    metalness: 0.08,
    roughness: 0.72,
  });
  const pageMaterial = new THREE.MeshStandardMaterial({
    color: 0xf1f5ff,
    emissive: 0x354f9b,
    emissiveIntensity: 0.12,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });

  for (const side of [-1, 1] as const) {
    const cover = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 1.92), coverMaterial);
    cover.position.set(side * 0.79, -0.13, 0);
    cover.rotation.z = side * -0.018;
    group.add(cover);

    const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 1.83), pageBlockMaterial);
    pageBlock.position.set(side * 0.77, -0.015, 0);
    pageBlock.rotation.z = side * -0.018;
    group.add(pageBlock);

    const page = new THREE.Mesh(createCurvedPageGeometry(side), pageMaterial);
    group.add(page);

    const pageLines = createPageLines(side);
    group.add(pageLines);

    // Fine metallic page-edge highlights make the open book read more clearly.
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.018, 0.025),
      new THREE.MeshBasicMaterial({ color: 0x9cb8ff, transparent: true, opacity: 0.8 }),
    );
    edge.position.set(side * 0.79, 0.018, -0.91);
    group.add(edge);
  }

  const spine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 1.9, 18),
    new THREE.MeshStandardMaterial({ color: 0x4b67bb, metalness: 0.55, roughness: 0.3 }),
  );
  spine.rotation.x = Math.PI / 2;
  spine.position.set(0, -0.065, 0);
  group.add(spine);

  const bookGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 2.8),
    new THREE.MeshBasicMaterial({
      color: 0x367cff,
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  bookGlow.position.set(0, -0.02, -0.72);
  group.add(bookGlow);

  return group;
}

function createCurvedPageGeometry(side: -1 | 1) {
  const segmentsX = 22;
  const segmentsZ = 18;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let ix = 0; ix <= segmentsX; ix += 1) {
    const u = ix / segmentsX;
    for (let iz = 0; iz <= segmentsZ; iz += 1) {
      const v = iz / segmentsZ;
      const x = side * u * 1.54;
      const y = 0.075 + Math.sin(u * Math.PI) * 0.2 + Math.sin(v * Math.PI) * 0.018;
      const z = (v - 0.5) * 1.78;
      positions.push(x, y, z);
    }
  }

  for (let ix = 0; ix < segmentsX; ix += 1) {
    for (let iz = 0; iz < segmentsZ; iz += 1) {
      const a = ix * (segmentsZ + 1) + iz;
      const b = (ix + 1) * (segmentsZ + 1) + iz;
      const c = b + 1;
      const d = a + 1;
      if (side === 1) indices.push(a, b, d, b, c, d);
      else indices.push(a, d, b, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createPageLines(side: -1 | 1) {
  const points: THREE.Vector3[] = [];
  const lineCount = 6;
  for (let row = 0; row < lineCount; row += 1) {
    const z = -0.58 + row * 0.2;
    const start = side * 0.27;
    const end = side * (row === 0 ? 1.22 : 1.35);
    const startU = Math.abs(start) / 1.54;
    const endU = Math.abs(end) / 1.54;
    const startV = (z + 0.89) / 1.78;
    const surfaceY = (u: number) =>
      0.075 + Math.sin(u * Math.PI) * 0.2 + Math.sin(startV * Math.PI) * 0.018 + 0.012;
    points.push(
      new THREE.Vector3(start, surfaceY(startU), z),
      new THREE.Vector3(end, surfaceY(endU), z),
    );
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return new THREE.LineSegments(
    geometry,
    new THREE.LineBasicMaterial({ color: 0x7a9bdf, transparent: true, opacity: 0.52 }),
  );
}

function createGlowingBrain() {
  const group = new THREE.Group();
  const brainMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x9b8cff,
    emissive: 0x512dff,
    emissiveIntensity: 1.25,
    metalness: 0.2,
    roughness: 0.27,
    clearcoat: 0.8,
    clearcoatRoughness: 0.2,
  });
  const cyanMaterial = new THREE.MeshStandardMaterial({
    color: 0x8eeaff,
    emissive: 0x13aaff,
    emissiveIntensity: 0.95,
    metalness: 0.24,
    roughness: 0.3,
  });
  const lobeGeometry = new THREE.SphereGeometry(1, 28, 22);

  const lobes: Array<[number, number, number, number, number, number]> = [
    [-0.34, 0.08, 0.02, 0.44, 0.46, 0.39],
    [-0.58, 0.34, 0.0, 0.34, 0.37, 0.34],
    [-0.62, -0.2, 0.02, 0.34, 0.34, 0.33],
    [-0.24, 0.52, 0.0, 0.34, 0.31, 0.32],
    [-0.25, -0.36, 0.02, 0.34, 0.29, 0.31],
    [-0.78, 0.06, -0.02, 0.24, 0.3, 0.29],
  ];

  for (const side of [-1, 1] as const) {
    for (let index = 0; index < lobes.length; index += 1) {
      const [x, y, z, sx, sy, sz] = lobes[index];
      const lobe = new THREE.Mesh(lobeGeometry, index % 3 === 0 ? cyanMaterial : brainMaterial);
      lobe.position.set(side * Math.abs(x), y, z);
      lobe.scale.set(sx, sy, sz);
      group.add(lobe);
    }
  }

  // A soft additive halo behind the lobes creates the illuminated-brain effect.
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 24),
    new THREE.MeshBasicMaterial({
      color: 0x7248ff,
      transparent: true,
      opacity: 0.17,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(1.32, 1.05, 0.72);
  glow.position.z = -0.14;
  group.add(glow);

  // A fine center seam and curved folds suggest the two brain hemispheres.
  const seamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.55, 0.37),
    new THREE.Vector3(-0.035, -0.22, 0.45),
    new THREE.Vector3(0.025, 0.12, 0.47),
    new THREE.Vector3(-0.025, 0.43, 0.38),
    new THREE.Vector3(0, 0.72, 0.2),
  ]);
  group.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(seamCurve, 36, 0.014, 7, false),
      new THREE.MeshBasicMaterial({ color: 0xc8f7ff, transparent: true, opacity: 0.82 }),
    ),
  );

  const foldMaterial = new THREE.LineBasicMaterial({ color: 0xd2caff, transparent: true, opacity: 0.68 });
  const foldPaths: Array<Array<[number, number, number]>> = [
    [[0.12, 0.42, 0.37], [0.26, 0.56, 0.34], [0.49, 0.49, 0.29], [0.62, 0.3, 0.25]],
    [[0.12, 0.08, 0.45], [0.32, 0.18, 0.39], [0.51, 0.08, 0.32], [0.66, -0.08, 0.25]],
    [[0.1, -0.27, 0.38], [0.29, -0.18, 0.37], [0.47, -0.3, 0.28], [0.58, -0.43, 0.22]],
  ];
  for (const side of [-1, 1] as const) {
    for (const path of foldPaths) {
      const curve = new THREE.CatmullRomCurve3(
        path.map(([x, y, z]) => new THREE.Vector3(side * x, y, z)),
      );
      group.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(28)),
          foldMaterial,
        ),
      );
    }
  }

  // Neural connections and bright synapse nodes around the brain.
  const nodes = [
    [-0.85, 0.22, 0.15], [-0.58, 0.7, 0.12], [-0.22, 0.78, 0.16],
    [0.22, 0.78, 0.16], [0.58, 0.7, 0.12], [0.85, 0.22, 0.15],
    [-0.8, -0.35, 0.18], [-0.42, -0.62, 0.15], [0, -0.7, 0.18],
    [0.42, -0.62, 0.15], [0.8, -0.35, 0.18], [0, 0.1, 0.52],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const connectionPairs: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 11], [11, 3], [3, 4], [4, 5],
    [0, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 5],
    [1, 11], [11, 4], [6, 11], [11, 10],
  ];
  const connectionPoints: THREE.Vector3[] = [];
  for (const [from, to] of connectionPairs) {
    connectionPoints.push(nodes[from], nodes[to]);
  }
  group.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(connectionPoints),
      new THREE.LineBasicMaterial({ color: 0x70e7ff, transparent: true, opacity: 0.55 }),
    ),
  );

  const nodeGeometry = new THREE.SphereGeometry(0.035, 12, 10);
  const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xbffaff });
  for (const point of nodes) {
    const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
    node.position.copy(point);
    group.add(node);
  }

  const brainLight = new THREE.PointLight(0x8e6aff, 8, 4, 2);
  brainLight.position.set(0, 0.05, 0.65);
  group.add(brainLight);

  return group;
}

function createAtom() {
  const group = new THREE.Group();
  const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0x56dfff, transparent: true, opacity: 0.78 });
  for (let index = 0; index < 3; index += 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 8, 64), orbitMaterial);
    ring.rotation.set(Math.PI / 2 + index * 0.82, index * 0.72, index * 0.42);
    ring.scale.set(1, 0.72, 1);
    group.add(ring);
  }
  const nucleus = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0xd9fbff }),
  );
  group.add(nucleus);
  const electron = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x9d86ff }),
  );
  electron.position.set(0.42, 0.12, 0.12);
  group.add(electron);
  return group;
}

function createGraduationCap() {
  const group = new THREE.Group();
  const capMaterial = new THREE.MeshStandardMaterial({
    color: 0x182b5a,
    emissive: 0x263d91,
    emissiveIntensity: 0.5,
    metalness: 0.5,
    roughness: 0.34,
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.075, 0.68), capMaterial);
  group.add(base);

  const top = new THREE.Mesh(new THREE.ConeGeometry(0.61, 0.16, 4), capMaterial);
  top.rotation.y = Math.PI / 4;
  top.position.y = 0.105;
  group.add(top);

  const tasselCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, 0.16, 0.12),
    new THREE.Vector3(0.53, 0.05, 0.16),
    new THREE.Vector3(0.58, -0.24, 0.18),
  ]);
  group.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(tasselCurve, 18, 0.012, 6, false),
      new THREE.MeshBasicMaterial({ color: 0x62ddff }),
    ),
  );
  const tasselEnd = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x9e8bff }),
  );
  tasselEnd.position.set(0.58, -0.24, 0.18);
  group.add(tasselEnd);
  return group;
}

function createStudyCard(accent: number) {
  const group = new THREE.Group();
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.58, 0.055),
    new THREE.MeshPhysicalMaterial({
      color: 0x111f43,
      emissive: accent,
      emissiveIntensity: 0.12,
      transparent: true,
      opacity: 0.82,
      metalness: 0.25,
      roughness: 0.32,
      clearcoat: 0.7,
    }),
  );
  group.add(panel);

  const border = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.84, 0.6, 0.06)),
    new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.72 }),
  );
  group.add(border);

  const bars: Array<[number, number, number]> = [
    [-0.18, 0.12, 0.35], [-0.08, -0.015, 0.52], [-0.22, -0.15, 0.28],
  ];
  for (const [x, y, width] of bars) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.018, 0.012),
      new THREE.MeshBasicMaterial({ color: accent }),
    );
    line.position.set(x + width / 2, y, 0.04);
    group.add(line);
  }

  const badge = new THREE.Mesh(
    new THREE.CircleGeometry(0.075, 18),
    new THREE.MeshBasicMaterial({ color: accent }),
  );
  badge.position.set(-0.27, 0.2, 0.04);
  group.add(badge);
  return group;
}

function createStarField(mobile = false) {
  const count = mobile ? 150 : 260;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = (Math.random() - 0.5) * 15;
    positions[index * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[index * 3 + 2] = -2 - Math.random() * 7;
    sizes[index] = 0.5 + Math.random() * 1.2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0x9bbcff,
      size: 0.025,
      transparent: true,
      opacity: 0.72,
      sizeAttenuation: true,
    }),
  );
}
