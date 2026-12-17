"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  PresentationControls,
  useGLTF,
} from "@react-three/drei";
import gsap from "gsap";
import type { Group, Mesh, PointLight } from "three";
import { Color, MeshPhysicalMaterial, MeshStandardMaterial } from "three";
import type { ReelMotionState } from "@/hooks/useSpinMachine";
import type { LockState, ReelId, SpinResult } from "@/types";
import { CameraDirector, type CameraShot } from "./CameraDirector";
import { Reel } from "./Reel";

type ArcadeCabinet3DProps = {
  result: SpinResult | null;
  locks: LockState;
  lockAllowed: boolean;
  reelMotion: Record<ReelId, ReelMotionState>;
  spinGeneration: number;
  reducedMotion: boolean;
  isSpinning: boolean;
  spinAllowed: boolean;
  onToggleLock: (id: ReelId) => void;
  onSpin: () => void;
};

const REEL_ORDER: ReelId[] = ["domain", "system", "tech"];

function resolveShot(isSpinning: boolean, hasResult: boolean): CameraShot {
  if (isSpinning) return "spinning";
  if (hasResult) return "reveal";
  return "idle";
}

/** Make dark Blender materials readable in the web scene. */
function polishMaterials(root: Group) {
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if (
        !(mat instanceof MeshStandardMaterial) &&
        !(mat instanceof MeshPhysicalMaterial)
      ) {
        continue;
      }
      const name = (mat.name || mesh.name || "").toLowerCase();

      if (name.includes("glass")) {
        mat.transparent = true;
        mat.opacity = 0.55;
        mat.roughness = 0.15;
        mat.metalness = 0.05;
        mat.envMapIntensity = 0.35;
        continue;
      }

      if (name.includes("screen") || name.includes("reelface")) {
        mat.emissive = new Color("#0a3d36");
        mat.emissiveIntensity = 0.55;
        mat.color = new Color("#061018");
        continue;
      }

      if (name.includes("neon") || name.includes("side")) {
        mat.color.setRGB(0.12, 0.12, 0.12);
        mat.emissive = new Color("#1a1a1a");
        mat.emissiveIntensity = 0.25;
        continue;
      }

      if (name.includes("amber") || name.includes("bulb") || name.includes("marqueelite")) {
        mat.color.setRGB(0.92, 0.9, 0.86);
        mat.emissive = new Color("#f7f4ef");
        mat.emissiveIntensity = 0.55;
        continue;
      }

      if (name.includes("button") || name.includes("btn")) {
        mat.color.setRGB(0.08, 0.08, 0.08);
        mat.emissive = new Color("#111111");
        mat.emissiveIntensity = 0.2;
        continue;
      }

      mat.envMapIntensity = Math.max(mat.envMapIntensity ?? 1, 1.05);
      if (name.includes("body") || name.includes("deck") || name.includes("marquee")) {
        mat.color.setRGB(0.94, 0.92, 0.88);
        mat.metalness = 0.18;
        mat.roughness = 0.28;
        mat.envMapIntensity = 1.2;
      } else if (name.includes("wood") || name.includes("base")) {
        mat.color.setRGB(0.12, 0.12, 0.12);
        mat.roughness = 0.45;
      }
      if (name.includes("chrome") || name.includes("bezel") || name.includes("gold")) {
        mat.color.setRGB(0.85, 0.84, 0.82);
        mat.envMapIntensity = 1.5;
        mat.metalness = 1;
        mat.roughness = 0.18;
      }
    }
  });
}

function CabinetModel({
  breathe,
  spinning,
}: {
  breathe: boolean;
  spinning: boolean;
}) {
  const group = useRef<Group>(null);
  const { scene } = useGLTF("/models/arcade_cabinet.glb?v=pearl");
  const cloned = useMemo(() => {
    const next = scene.clone(true);
    polishMaterials(next as unknown as Group);
    return next;
  }, [scene]);

  useFrame(() => {
    if (!group.current) return;
    const t = performance.now();

    if (spinning) {
      group.current.rotation.y = Math.sin(t * 0.045) * 0.01;
      group.current.rotation.x = Math.sin(t * 0.062) * 0.005;
      group.current.position.y = -0.55 + Math.sin(t * 0.08) * 0.003;
      return;
    }

    group.current.rotation.x = 0;
    if (!breathe) {
      group.current.rotation.y = 0;
      group.current.position.y = -0.55;
      return;
    }
    group.current.rotation.y = Math.sin(t * 0.00032) * 0.04;
    group.current.position.y = -0.55 + Math.sin(t * 0.001) * 0.004;
  });

  return (
    <group ref={group} position={[0, -0.55, 0]} scale={1}>
      <primitive object={cloned} />
    </group>
  );
}

function SpinLights({ active }: { active: boolean }) {
  const neon = useRef<PointLight>(null);
  const amber = useRef<PointLight>(null);

  useFrame(() => {
    const pulse = active
      ? 1.25 + Math.sin(performance.now() * 0.012) * 0.45
      : 1;
    if (neon.current) neon.current.intensity = 2.4 * pulse;
    if (amber.current)
      amber.current.intensity = 1.6 * (active ? pulse * 0.9 : 1);
  });

  return (
    <>
      <pointLight
        ref={neon}
        position={[-1.2, 1.8, 1.6]}
        intensity={2.0}
        color="#ffffff"
      />
      <pointLight
        ref={amber}
        position={[0.4, 1.6, 0.4]}
        intensity={1.2}
        color="#ebe4d8"
      />
    </>
  );
}

function Scene({
  reducedMotion,
  isSpinning,
  shot,
}: {
  reducedMotion: boolean;
  isSpinning: boolean;
  shot: CameraShot;
}) {
  const allowDrag = shot === "idle" && !isSpinning;

  return (
    <>
      <color attach="background" args={["#f2efe9"]} />
      <fog attach="fog" args={["#f2efe9", 9, 20]} />
      <hemisphereLight args={["#ffffff", "#d8d2c8", 0.85]} />
      <ambientLight intensity={0.78} />
      <spotLight
        position={[2.4, 3.8, 3.2]}
        angle={0.45}
        penumbra={0.7}
        intensity={3.6}
        castShadow
        color="#ffffff"
      />
      <spotLight
        position={[-2.2, 2.8, 2.6]}
        angle={0.55}
        penumbra={0.8}
        intensity={1.4}
        color="#f5f0e8"
      />
      <pointLight position={[0, 1.4, 1.8]} intensity={1.2} color="#ffffff" />
      <SpinLights active={isSpinning && !reducedMotion} />
      <directionalLight position={[0, 4, -2]} intensity={0.55} color="#fffaf2" />

      <CameraDirector shot={shot} reducedMotion={reducedMotion} />

      <PresentationControls
        global={allowDrag}
        snap={allowDrag}
        speed={allowDrag ? 0.75 : 0}
        zoom={0.95}
        polar={allowDrag ? [-0.08, 0.22] : [0, 0]}
        azimuth={allowDrag ? [-0.4, 0.4] : [0, 0]}
      >
        <CabinetModel
          breathe={allowDrag && !reducedMotion}
          spinning={isSpinning && !reducedMotion}
        />
      </PresentationControls>

      <ContactShadows
        position={[0, -0.55, 0]}
        opacity={0.35}
        scale={9}
        blur={3.2}
        far={5}
        color="#1a1814"
      />
      <Environment preset="apartment" environmentIntensity={0.45} />
    </>
  );
}

/**
 * Blender GLB cabinet + HTML overlays (avoids drei Html / React 19 portal bugs).
 */
export function ArcadeCabinet3D(props: ArcadeCabinet3DProps) {
  const {
    result,
    locks,
    lockAllowed,
    reelMotion,
    spinGeneration,
    reducedMotion,
    isSpinning,
    spinAllowed,
    onToggleLock,
    onSpin,
  } = props;

  const shot = resolveShot(isSpinning, result !== null);
  const reveal = shot === "reveal";
  const panelRef = useRef<HTMLDivElement>(null);
  const wasSpinningRef = useRef(isSpinning);

  useEffect(() => {
    const el = panelRef.current;
    if (!el || reducedMotion) {
      wasSpinningRef.current = isSpinning;
      return;
    }

    if (wasSpinningRef.current && !isSpinning && result) {
      gsap.fromTo(
        el,
        { scale: 0.94, y: 12, opacity: 0.75 },
        {
          scale: 1.02,
          y: 0,
          opacity: 1,
          duration: 0.95,
          ease: "power3.out",
        },
      );
    }

    wasSpinningRef.current = isSpinning;
  }, [isSpinning, result, reducedMotion]);

  useEffect(() => {
    if (!isSpinning || reducedMotion || !panelRef.current) return;
    gsap.to(panelRef.current, {
      scale: 0.97,
      duration: 0.3,
      ease: "power2.out",
    });
  }, [spinGeneration, isSpinning, reducedMotion]);

  return (
    <div
      className="relative h-[min(72vh,640px)] min-h-[520px] w-full max-w-4xl overflow-hidden rounded-[1.5rem] border border-black/10 bg-[#f2efe9] shadow-[0_30px_80px_rgba(20,18,14,0.12),inset_0_1px_0_rgba(255,255,255,0.85)]"
      style={{ touchAction: "none" }}
    >
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,rgba_50%,rgba(244,241,236,0.55)_100%)]"
        aria-hidden
      />

      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [1.35, 0.95, 2.85], fov: 34 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.2;
        }}
      >
        <Suspense fallback={null}>
          <Scene
            reducedMotion={reducedMotion}
            isSpinning={isSpinning}
            shot={shot}
          />
        </Suspense>
      </Canvas>

      {/* Reels sit over the cabinet screen region */}
      <div
        className={`pointer-events-none absolute z-10 transition-all duration-700 ease-out ${
          reveal
            ? "inset-x-[12%] top-[26%] sm:inset-x-[18%] sm:top-[28%]"
            : "inset-x-[14%] top-[24%] sm:inset-x-[20%] sm:top-[26%]"
        }`}
      >
        <div
          ref={panelRef}
          className={`pointer-events-auto origin-center rounded-2xl border p-2 shadow-[0_18px_48px_rgba(20,18,14,0.14)] backdrop-blur-xl transition-[border-color,box-shadow,background] duration-300 sm:p-2.5 ${
            isSpinning
              ? "border-black/25 bg-white/55 shadow-[0_18px_48px_rgba(20,18,14,0.16)]"
              : reveal
                ? "border-black/20 bg-white/70 shadow-[0_22px_56px_rgba(20,18,14,0.14)]"
                : "border-black/12 bg-white/45"
          }`}
          role="group"
          aria-label="بكرات الماكينة"
          aria-busy={isSpinning}
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-2.5">
            {REEL_ORDER.map((id) => (
              <div key={id} className="min-w-0 flex-1">
                <Reel
                  id={id}
                  result={result}
                  locked={locks[id]}
                  lockDisabled={!lockAllowed}
                  motionState={reelMotion[id]}
                  spinGeneration={spinGeneration}
                  reducedMotion={reducedMotion}
                  onToggleLock={() => onToggleLock(id)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`pointer-events-none absolute inset-x-0 z-10 flex justify-center transition-all duration-700 ${
          reveal ? "bottom-[10%] sm:bottom-[12%]" : "bottom-[11%] sm:bottom-[13%]"
        }`}
      >
        <button
          type="button"
          onClick={onSpin}
          disabled={!spinAllowed}
          aria-busy={isSpinning}
          className="pointer-events-auto min-h-[3.15rem] min-w-[9.5rem] rounded-full border border-black/90 bg-gradient-to-b from-[#2a2a2a] via-[#111] to-black px-9 font-display text-lg font-bold tracking-wide text-[#f7f4ef] shadow-[0_16px_40px_rgba(12,12,12,0.28)] transition enabled:hover:brightness-110 enabled:active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isSpinning ? "جاري اللف…" : "لف"}
        </button>
      </div>

      <p className="pointer-events-none absolute bottom-3 inset-inline-start-4 z-10 text-[10px] tracking-wide text-black/35">
        {reveal
          ? "عرض أمامي 90° · زوم على الشاشة"
          : isSpinning
            ? "البكرات تدور…"
            : "اسحب للتدوير · ثم اضغط لف"}
      </p>
    </div>
  );
}

useGLTF.preload("/models/arcade_cabinet.glb?v=pearl");
