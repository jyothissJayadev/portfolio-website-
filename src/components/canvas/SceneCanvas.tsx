import { Suspense, lazy } from "react";

const Scene = lazy(() => import("./Scene"));

export default function SceneCanvas() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
    </div>
  );
}
