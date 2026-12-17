"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";

export type CameraShot = "idle" | "spinning" | "reveal";

type CameraDirectorProps = {
  shot: CameraShot;
  reducedMotion: boolean;
};

/** Look-at points in Y-up GLB space (cabinet centered after model offset). */
const LOOK = {
  idle: new THREE.Vector3(0, 0.28, 0),
  spinning: new THREE.Vector3(0, 0.32, 0.02),
  reveal: new THREE.Vector3(0, 0.36, 0.04),
};

/**
 * Idle = whole cabinet readable in one frame.
 * Spinning = push toward the screen.
 * Reveal = front-on 90° + zoom (still showing bezel around reels).
 */
const POSE = {
  idle: { x: 1.35, y: 0.95, z: 2.85, fov: 34 },
  spinning: { x: 0.55, y: 0.88, z: 2.2, fov: 30 },
  reveal: { x: 0, y: 0.78, z: 1.7, fov: 28 },
};

export function CameraDirector({ shot, reducedMotion }: CameraDirectorProps) {
  const { camera } = useThree();
  const lookTarget = useRef(LOOK.idle.clone());
  const tweens = useRef<gsap.core.Tween[]>([]);
  const ready = useRef(false);

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const pose = POSE[shot] ?? POSE.idle;
    const look = LOOK[shot] ?? LOOK.idle;

    for (const t of tweens.current) t.kill();
    tweens.current = [];

    const applyLook = (amount: number) => {
      lookTarget.current.lerp(look, amount);
      persp.lookAt(lookTarget.current);
    };

    if (reducedMotion || !ready.current) {
      persp.position.set(pose.x, pose.y, pose.z);
      persp.fov = pose.fov;
      persp.updateProjectionMatrix();
      lookTarget.current.copy(look);
      persp.lookAt(lookTarget.current);
      ready.current = true;
      return;
    }

    const duration = shot === "reveal" ? 1.5 : shot === "spinning" ? 0.6 : 1.0;
    const ease = shot === "reveal" ? "power4.inOut" : "power2.inOut";

    tweens.current.push(
      gsap.to(persp.position, {
        x: pose.x,
        y: pose.y,
        z: pose.z,
        duration,
        ease,
        onUpdate: () => applyLook(shot === "reveal" ? 0.08 : 0.14),
        onComplete: () => {
          lookTarget.current.copy(look);
          persp.lookAt(lookTarget.current);
        },
      }),
      gsap.to(persp, {
        fov: pose.fov,
        duration,
        ease,
        onUpdate: () => persp.updateProjectionMatrix(),
      }),
    );

    return () => {
      for (const t of tweens.current) t.kill();
      tweens.current = [];
    };
  }, [shot, reducedMotion, camera]);

  return null;
}
