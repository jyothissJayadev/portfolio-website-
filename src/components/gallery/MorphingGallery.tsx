// Adapted from Spatty (https://github.com/eloi-web/Spatty), MIT License,
// Copyright (c) 2026 Ntwali Rwilima Eloi Miguel.
// Changed to be driven by page scroll instead of the mouse wheel and a mode toggle,
// and the background tint (Spatty's SceneEnvironment) is dropped so the canvas matches the page.
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Image as DreiImage } from "@react-three/drei";
import { THEME } from "@/lib/theme";
import { MORPH_END, MORPH_START, type GalleryControls } from "./controls";

const SPHERE_RADIUS = 35;
const TUNNEL_SPACING = 8;
// Card size in world units (width, height).
const CARD_SIZE: [number, number] = [9.5, 13];
// How far the scroll zooms into the sphere before the morph starts (0 = far, 1 = inside).
const SPHERE_MAX_ZOOM = 0.55;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (t: number) => t * t * (3 - 2 * t);

// Pre-allocated objects to avoid per-frame garbage collection.
const _rotMatrix = new THREE.Matrix4();
const _euler = new THREE.Euler(0, 0, 0, "YXZ");
const _sp = new THREE.Vector3();
const _ls = new THREE.Vector3();
const _lt = new THREE.Vector3();
const _lx = new THREE.Vector3();
const _ndc = new THREE.Vector3();
const _badgeWorld = new THREE.Vector3();
const _badgeNdc = new THREE.Vector3();

// Page background (--background in globals.css); the scene and fog use it so the canvas blends into the page.
const BG = THEME.bg;

// Image zoom inside a card while hovered vs spotlighted on screen.
const HOVER_ZOOM = 1.12;
const ACTIVE_ZOOM = 1.045;
// Pointer travel (px) between press and release above which a click counts as a drag.
const CLICK_TOLERANCE = 6;

/** Build a single BufferGeometry with four crisp corner brackets framing a card. */
function createCornerFrameGeometry(w: number, h: number, pad = 0.38, arm = 1.25, thickness = 0.11) {
  const hw = w / 2 + pad;
  const hh = h / 2 + pad;
  const verts: number[] = [];

  const pushRect = (x0: number, y0: number, x1: number, y1: number) => {
    verts.push(x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y0, 0, x1, y1, 0, x0, y1, 0);
  };

  for (const sx of [-1, 1] as const) {
    for (const sy of [-1, 1] as const) {
      const hx0 = sx === 1 ? hw - arm : -hw;
      const hx1 = sx === 1 ? hw : -hw + arm;
      const hy0 = sy === 1 ? hh - thickness : -hh;
      const hy1 = sy === 1 ? hh : -hh + thickness;
      pushRect(hx0, hy0, hx1, hy1);

      const vx0 = sx === 1 ? hw - thickness : -hw;
      const vx1 = sx === 1 ? hw : -hw + thickness;
      const vy0 = sy === 1 ? hh - arm : -hh + thickness;
      const vy1 = sy === 1 ? hh - thickness : -hh + arm;
      pushRect(vx0, vy0, vx1, vy1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  return geo;
}

export default function MorphingGallery({
  images,
  controls,
  autoRotate,
  reducedMotion,
  onSelect,
  onHover,
  onActiveCardChange,
  onSpotlightMove,
}: {
  images: string[];
  controls: React.RefObject<GalleryControls>;
  autoRotate: boolean;
  reducedMotion: boolean;
  /** Called with the card index when a card is clicked. */
  onSelect: (index: number) => void;
  /** Called with the hovered card index, or null when no card is hovered. */
  onHover: (index: number | null) => void;
  /** Called when the spotlighted card on screen changes. */
  onActiveCardChange?: (index: number | null) => void;
  /** Called each frame with the 2D screen position and visibility of the spotlighted card's indicator. */
  onSpotlightMove?: (x: number, y: number, opacity: number) => void;
}) {
  // Fibonacci-spiral positions on the sphere, before rotation.
  const spherePos = useMemo(() => {
    const n = images.length;
    const phi = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: n }, (_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      return new THREE.Vector3(Math.cos(theta) * r * SPHERE_RADIUS, y * SPHERE_RADIUS, Math.sin(theta) * r * SPHERE_RADIUS);
    });
  }, [images.length]);

  // Tunnel positions, alternating left and right with deterministic jitter.
  const tunnelPos = useMemo(() => {
    const h = (n: number) => ((n * 2654435761) >>> 0) / 4294967296;
    return images.map(
      (_, i) =>
        new THREE.Vector3(
          // Far enough out that the camera flies between the cards, not through them.
          (i % 2 === 0 ? -1 : 1) * (8 + h(i * 3 + 1) * 3),
          (h(i * 7 + 2) - 0.5) * 6,
          -(i + 1) * TUNNEL_SPACING,
        ),
    );
  }, [images]);

  const cornerGeo = useMemo(() => createCornerFrameGeometry(CARD_SIZE[0], CARD_SIZE[1]), []);
  useEffect(() => () => cornerGeo.dispose(), [cornerGeo]);

  const morph = useRef(0);
  const worldRotY = useRef(0);
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const imageRefs = useRef<(THREE.Mesh | null)[]>([]);
  const frameRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hovered = useRef<number | null>(null);
  const lastInScreen = useRef<number | null>(null);
  const lastReportedActive = useRef<number | null>(null);
  const badgePos = useRef({ x: 0, y: 0, opacity: 0 });

  useFrame((state, delta) => {
    const c = controls.current;
    const p = c.scroll;

    // 1. Map scroll progress to morph amount and per-mode zoom.
    const targetMorph = smoothstep(clamp01((p - MORPH_START) / (MORPH_END - MORPH_START)));
    morph.current += (targetMorph - morph.current) * (1 - Math.exp(-6 * delta));
    const t = morph.current;
    const sphereZoom = clamp01(p / MORPH_START) * SPHERE_MAX_ZOOM;
    const tunnelZoom = clamp01((p - MORPH_END) / (1 - MORPH_END));

    // 2. Slow auto-rotation that fades out in the tunnel (no drag rotation).
    if (autoRotate) worldRotY.current += delta * 0.05 * (1 - t);
    _euler.set(0, worldRotY.current, 0, "YXZ");
    _rotMatrix.makeRotationFromEuler(_euler);

    // 3. Camera: dolly toward the sphere, then down the tunnel (stopping so the final card stays framed).
    const tunnelLen = Math.max(0, images.length * TUNNEL_SPACING - 20);
    const sphereCamZ = 150 - sphereZoom * 170;
    const tunnelCamZ = -(tunnelZoom * tunnelLen);
    const cam = state.camera;
    cam.position.z = THREE.MathUtils.lerp(
      cam.position.z,
      THREE.MathUtils.lerp(sphereCamZ, tunnelCamZ, t),
      1 - Math.exp(-4.2 * delta),
    );
    cam.updateMatrixWorld();

    // 4. Position every card and find the one best framed on screen.
    const groups = groupRefs.current;
    let bestIdx: number | null = null;
    let bestScore = Infinity;

    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      if (!group || !spherePos[i] || !tunnelPos[i]) continue;
      _sp.copy(spherePos[i]).applyMatrix4(_rotMatrix);
      group.position.lerpVectors(_sp, tunnelPos[i], t);

      // Sphere cards face outward; tunnel cards angle subtly inward as you scroll near them.
      const dz = cam.position.z - group.position.z;
      const tunnelApproach = t * smoothstep(clamp01(1 - Math.abs(dz - 24) / 28));
      _ls.copy(_sp).multiplyScalar(2);
      _lt.set(
        group.position.x * (1 - 0.24 * tunnelApproach),
        group.position.y * (1 - 0.16 * tunnelApproach),
        group.position.z + 1000 * (1 - 0.85 * tunnelApproach) + Math.max(24, dz) * 0.85 * tunnelApproach,
      );
      _lx.lerpVectors(_ls, _lt, t);
      group.lookAt(_lx);

      _ndc.copy(group.position).project(cam);
      const inView = dz > 10 && _ndc.z < 1 && Math.abs(_ndc.x) < 1.05 && Math.abs(_ndc.y) < 0.92;
      if (inView) {
        const radial = Math.hypot(_ndc.x, _ndc.y);
        const hysteresis = lastInScreen.current === i ? -2.5 : 0;
        const score = dz + radial * 24 + hysteresis;
        if (score < bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
    }

    lastInScreen.current = bestIdx;
    const spotlightIdx = hovered.current ?? (p > 0.015 ? bestIdx : null);
    if (spotlightIdx !== lastReportedActive.current) {
      lastReportedActive.current = spotlightIdx;
      onActiveCardChange?.(spotlightIdx);
    }

    // 5. Animate card emphasis, zoom, and corner reticle for the spotlighted card.
    const elapsed = state.clock.elapsedTime;
    const pulse = reducedMotion ? 0 : Math.sin(elapsed * 2.8);
    const scaleK = 1 - Math.exp(-10 * delta);

    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      const imageMesh = imageRefs.current[i];
      const frameMesh = frameRefs.current[i];
      if (!group || !imageMesh) continue;

      const isHovered = hovered.current === i;
      const isSpotlight = spotlightIdx === i;

      const targetGroupScale = isHovered ? 1.075 : isSpotlight ? 1.04 : 1;
      const nextScale = THREE.MathUtils.lerp(group.scale.x, targetGroupScale, scaleK);
      group.scale.setScalar(nextScale);

      const material = imageMesh.material as unknown as { zoom: number };
      const targetZoom = isHovered ? HOVER_ZOOM : isSpotlight ? ACTIVE_ZOOM : 1;
      material.zoom = THREE.MathUtils.lerp(material.zoom, targetZoom, scaleK);

      if (frameMesh) {
        const frameMat = frameMesh.material as THREE.MeshBasicMaterial;
        const targetOpacity = isHovered ? 0.95 : isSpotlight ? 0.68 + 0.2 * (0.5 + 0.5 * pulse) : 0;
        frameMat.opacity = THREE.MathUtils.lerp(frameMat.opacity, targetOpacity, scaleK);
        frameMesh.visible = frameMat.opacity > 0.01;
        const frameScale = isHovered ? 1.01 : isSpotlight ? 1 + 0.014 * pulse : 1;
        frameMesh.scale.setScalar(frameScale);
      }
    }

    // 6. Project the spotlighted card to 2D viewport coordinates for the click indicator.
    if (onSpotlightMove) {
      const targetGroup = spotlightIdx !== null ? groups[spotlightIdx] : null;
      const introClear = smoothstep(clamp01((p - 0.015) / 0.055));
      const targetOpacity = targetGroup ? (hovered.current !== null ? 1 : introClear) : 0;

      if (targetGroup && targetOpacity > 0.01) {
        targetGroup.updateMatrixWorld();
        _badgeWorld.set(0, -CARD_SIZE[1] * 0.5 - 1.1, 0).applyMatrix4(targetGroup.matrixWorld);
        _badgeNdc.copy(_badgeWorld).project(cam);
        if (_badgeNdc.z >= 1) {
          _badgeNdc.copy(targetGroup.position).project(cam);
        }
        const rawX = (_badgeNdc.x * 0.5 + 0.5) * state.size.width;
        const rawY = (-_badgeNdc.y * 0.5 + 0.5) * state.size.height;
        const padX = Math.min(130, state.size.width * 0.3);
        const targetX = THREE.MathUtils.clamp(rawX, padX, Math.max(padX, state.size.width - padX));
        const targetY = THREE.MathUtils.clamp(rawY, 185, Math.max(185, state.size.height - 48));

        if (reducedMotion || (badgePos.current.opacity < 0.02 && targetOpacity > 0.02)) {
          badgePos.current.x = targetX;
          badgePos.current.y = targetY;
        } else {
          const k = 1 - Math.exp(-10 * delta);
          badgePos.current.x += (targetX - badgePos.current.x) * k;
          badgePos.current.y += (targetY - badgePos.current.y) * k;
        }
      }

      const opacityK = reducedMotion ? 1 : 1 - Math.exp(-12 * delta);
      badgePos.current.opacity += (targetOpacity - badgePos.current.opacity) * opacityK;
      onSpotlightMove(badgePos.current.x, badgePos.current.y, badgePos.current.opacity);
    }
  });

  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 80, 230]} />
      {images.map((url, i) => (
        <group
          key={url + i}
          ref={(el) => {
            groupRefs.current[i] = el;
          }}
          position={spherePos[i].toArray()}
        >
          <DreiImage
            ref={(el) => {
              imageRefs.current[i] = el as THREE.Mesh | null;
            }}
            url={url}
            transparent
            side={THREE.DoubleSide}
            scale={CARD_SIZE}
            onClick={(e) => {
              if (e.delta > CLICK_TOLERANCE) return;
              e.stopPropagation();
              onSelect(i);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              hovered.current = i;
              onHover(i);
            }}
            onPointerOut={() => {
              if (hovered.current !== i) return;
              hovered.current = null;
              onHover(null);
            }}
          />
          <mesh
            ref={(el) => {
              frameRefs.current[i] = el;
            }}
            geometry={cornerGeo}
            position={[0, 0, 0.04]}
            visible={false}
          >
            <meshBasicMaterial
              color={THEME.primarySoft}
              transparent
              opacity={0}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}
