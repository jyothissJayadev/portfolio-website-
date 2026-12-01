import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, Preload, Stars } from "@react-three/drei";
import * as THREE from "three";
import { scroll, startScrollTracking } from "@/lib/scroll";
import { THEME } from "@/lib/theme";

// Camera keyframes distributed across the full normalized scroll progress (0 to 1),
// so the starfield keeps gliding smoothly through About.
const CAMERA_STOPS = [
  new THREE.Vector3(0, 0, 8),
  new THREE.Vector3(2.5, 0.8, 6.5),
  new THREE.Vector3(-2.5, -0.6, 5),
  new THREE.Vector3(1.5, 1.2, 6),
  new THREE.Vector3(0, 1.8, 8.5),
];

const _target = new THREE.Vector3();

function ScrollCamera({
  pointer,
  reducedMotion,
}: {
  pointer: React.RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  useFrame(({ camera }, delta) => {
    const scaled = Math.min(Math.max(scroll.progress, 0), 1) * (CAMERA_STOPS.length - 1);
    const i = Math.min(Math.floor(scaled), CAMERA_STOPS.length - 2);
    _target.lerpVectors(CAMERA_STOPS[i], CAMERA_STOPS[i + 1], scaled - i);
    if (!reducedMotion) {
      _target.x += pointer.current.x * 0.7;
      _target.y += pointer.current.y * 0.4;
    }
    camera.position.lerp(_target, 1 - Math.exp(-3.5 * delta));
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function DriftingStars({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!group.current || reducedMotion) return;
    group.current.rotation.y += delta * 0.012;
  });
  return (
    <group ref={group}>
      <Stars radius={65} depth={45} count={2800} factor={3.2} saturation={0} fade speed={reducedMotion ? 0 : 0.45} />
    </group>
  );
}

// True while a section marked data-covers-background fills the whole viewport,
// so the starfield behind it can't be seen and doesn't need to render.
function useCovered() {
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const update = () => {
      const covers = document.querySelectorAll("[data-covers-background]");
      setCovered(
        Array.from(covers).some((el) => {
          const rect = el.getBoundingClientRect();
          return rect.top <= 0 && rect.bottom >= window.innerHeight;
        }),
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return covered;
}

export default function Scene() {
  useEffect(() => startScrollTracking(), []);
  const covered = useCovered();
  const pointer = useRef({ x: 0, y: 0 });
  const [reducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      frameloop={covered ? "never" : "always"}
    >
      <fog attach="fog" args={[THEME.bg, 40, 105]} />
      <Suspense fallback={null}>
        <DriftingStars reducedMotion={reducedMotion} />
        <Preload all />
      </Suspense>
      <ScrollCamera pointer={pointer} reducedMotion={reducedMotion} />
      <AdaptiveDpr pixelated />
    </Canvas>
  );
}
