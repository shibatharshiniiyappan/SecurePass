import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CentralShieldAssembly } from './CentralShieldAssembly';
import { SurroundingNodes } from './SurroundingNodes';
import { createCircuitFloorTexture } from './materials';
import {
  detectWebGLCapabilities,
  usePrefersReducedMotion,
} from '../../utils/webglSupport';

const BASE_CAM_X = 0;
const BASE_CAM_Y = 5.35;
const BASE_CAM_Z = 9.45;
const LOOK_AT_TARGET = new THREE.Vector3(0, 0.95, 0.35);

/**
 * Generates procedural studio PBR reflections via RoomEnvironment without external .hdr URLs.
 */
const StudioEnvironment: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene]);

  return null;
};

/**
 * On software WebGL (SwiftShader/llvmpipe), paces on-demand frames after GPU fence completion
 * so continuous 360-degree shield rotation renders cleanly without blocking the browser main thread.
 */
const SoftwareLoopPacer: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    let timerId = 0;

    const scheduleNext = () => {
      if (cancelled) return;
      const rawGl = gl.getContext() as WebGL2RenderingContext;
      if (rawGl && typeof rawGl.fenceSync === 'function') {
        const sync = rawGl.fenceSync(rawGl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        rawGl.flush();
        const poll = () => {
          if (cancelled) {
            if (sync) rawGl.deleteSync(sync);
            return;
          }
          const status = sync
            ? rawGl.getSyncParameter(sync, rawGl.SYNC_STATUS)
            : rawGl.SIGNALED;
          if (status === rawGl.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) rawGl.deleteSync(sync);
            timerId = window.setTimeout(() => {
              if (!cancelled) {
                invalidate();
                scheduleNext();
              }
            }, 85);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) {
            invalidate();
            scheduleNext();
          }
        }, 90);
      }
    };

    invalidate();
    scheduleNext();

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [enabled, gl, invalidate]);

  return null;
};

/**
 * Subtle mouse-responsive camera parallax rig using frame-rate-independent damping.
 */
const CameraParallaxRig: React.FC<{ prefersReducedMotion: boolean }> = ({
  prefersReducedMotion,
}) => {
  const { camera, size } = useThree();

  useFrame((state, delta) => {
    const aspect = size.width / Math.max(1, size.height);
    // Pull back gracefully on narrower containers so outer pedestals never clip
    const aspectPullback = aspect < 1.15 ? (1.15 - aspect) * 4.5 : 0;
    const zTarget = BASE_CAM_Z + aspectPullback;
    const yBase = BASE_CAM_Y + aspectPullback * 0.45;

    if (prefersReducedMotion) {
      camera.position.set(BASE_CAM_X, yBase, zTarget);
      camera.lookAt(LOOK_AT_TARGET);
      return;
    }

    const clampedDelta = Math.min(delta, 0.05);
    const targetX = BASE_CAM_X + state.pointer.x * 0.72;
    const targetY = yBase + state.pointer.y * 0.36;

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      targetX,
      3.5,
      clampedDelta
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      targetY,
      3.5,
      clampedDelta
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      zTarget,
      4.5,
      clampedDelta
    );
    camera.lookAt(LOOK_AT_TARGET);
  });

  return null;
};

/**
 * Subtle golden dust particles rising softly around the central shield.
 */
const GoldenParticles: React.FC<{ prefersReducedMotion: boolean }> = ({
  prefersReducedMotion,
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const particleCount = 64;

  const { geometry, speeds } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const spd = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Deterministic distribution using golden angle
      const angle = i * 2.39996;
      const radius = 0.7 + ((i * 37) % 100) / 100 * 3.1;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 0.25 + ((i * 53) % 100) / 100 * 3.2;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      spd[i] = 0.14 + ((i * 19) % 10) * 0.018;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, speeds: spd };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    if (prefersReducedMotion || !pointsRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      let y = arr[i * 3 + 1] + speeds[i] * clampedDelta;
      if (y > 3.6) {
        y = 0.25;
      }
      arr[i * 3 + 1] = y;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#e6c485"
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.78}
        depthWrite={false}
      />
    </points>
  );
};

/**
 * Circuit-etched deep emerald ground floor.
 */
const CircuitFloor: React.FC<{ isSoftwareGl: boolean }> = ({ isSoftwareGl }) => {
  const floorTexture = useMemo(() => createCircuitFloorTexture(), []);

  useEffect(() => {
    return () => {
      floorTexture.dispose();
    };
  }, [floorTexture]);

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow={!isSoftwareGl}
    >
      <planeGeometry args={[28, 28]} />
      <meshStandardMaterial
        map={floorTexture}
        color="#ffffff"
        roughness={0.72}
        metalness={0.22}
      />
    </mesh>
  );
};

export const CyberSecurityScene3D: React.FC = () => {
  const capabilities = useMemo(() => detectWebGLCapabilities(), []);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [contextLost, setContextLost] = useState(false);

  if (!capabilities.supported || contextLost) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-[#D4AD70]/35 bg-[#112A1F]">
        <img
          src="/assets/aistudio/Emerald_Cybersecurity_Shield_Network_742b05fb.png"
          alt="SecurePass emerald and gold cybersecurity shield network"
          className="h-full w-full object-cover opacity-90"
        />
      </div>
    );
  }

  const usePacedLoop = capabilities.isSoftwareGl && !prefersReducedMotion;
  const frameloopMode: 'always' | 'demand' =
    prefersReducedMotion || capabilities.isSoftwareGl ? 'demand' : 'always';

  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-xl border border-[#D4AD70]/30 bg-[#143325]"
      data-testid="hero-3d-canvas-container"
    >
      <Canvas
        frameloop={frameloopMode}
        dpr={capabilities.isSoftwareGl ? 1 : [1, 2]}
        shadows={!capabilities.isSoftwareGl}
        camera={{
          position: [BASE_CAM_X, BASE_CAM_Y, BASE_CAM_Z],
          fov: 40,
          near: 0.1,
          far: 60,
        }}
        gl={{
          antialias: !capabilities.isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        onCreated={({ gl, scene }) => {
          scene.background = new THREE.Color('#143325');
          scene.fog = new THREE.Fog('#143325', 11.5, 22.0);

          const canvas = gl.domElement;
          const onLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const onRestored = () => {
            setContextLost(false);
          };
          canvas.addEventListener('webglcontextlost', onLost, false);
          canvas.addEventListener('webglcontextrestored', onRestored, false);
        }}
      >
        <StudioEnvironment />
        <SoftwareLoopPacer enabled={usePacedLoop} />
        <CameraParallaxRig prefersReducedMotion={prefersReducedMotion} />

        {/* Three-point warm gold + cool emerald studio lighting */}
        <hemisphereLight args={['#a9e3c6', '#0c1f16', 0.85]} />
        <directionalLight
          position={[5.5, 8.5, 6]}
          intensity={2.1}
          color="#fff1d1"
          castShadow={!capabilities.isSoftwareGl}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-6, 4.5, -4]}
          intensity={1.15}
          color="#4ab884"
        />

        <CircuitFloor isSoftwareGl={capabilities.isSoftwareGl} />

        <CentralShieldAssembly
          isSoftwareGl={capabilities.isSoftwareGl}
          prefersReducedMotion={prefersReducedMotion}
        />

        <SurroundingNodes isSoftwareGl={capabilities.isSoftwareGl} />

        <GoldenParticles prefersReducedMotion={prefersReducedMotion} />
      </Canvas>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_44px_rgba(20,51,37,0.8)]"
      />
    </div>
  );
};

export default CyberSecurityScene3D;
