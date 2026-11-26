import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createRoundedRectShape, createShieldShape } from './materials';

interface CentralShieldAssemblyProps {
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
}

export const CentralShieldAssembly: React.FC<CentralShieldAssemblyProps> = ({
  isSoftwareGl,
  prefersReducedMotion,
}) => {
  const shieldGroupRef = useRef<THREE.Group>(null);
  const platformGroupRef = useRef<THREE.Group>(null);
  const outerOrbitRef = useRef<THREE.Mesh>(null);
  const innerOrbitRef = useRef<THREE.Mesh>(null);
  const auraMeshRef = useRef<THREE.Mesh>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);

  const geometries = useMemo(() => {
    const outerFrameShape = createShieldShape(1.06);
    const outerFrameGeo = new THREE.ExtrudeGeometry(outerFrameShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 4,
      curveSegments: 28,
    });
    outerFrameGeo.center();

    const emeraldCoreShape = createShieldShape(0.94);
    const emeraldCoreGeo = new THREE.ExtrudeGeometry(emeraldCoreShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 28,
    });
    emeraldCoreGeo.center();

    const innerRimShape = createShieldShape(0.81);
    const innerRimGeo = new THREE.ExtrudeGeometry(innerRimShape, {
      depth: 0.25,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 24,
    });
    innerRimGeo.center();

    const padlockBodyShape = createRoundedRectShape(0.62, 0.54, 0.09);
    const padlockBodyGeo = new THREE.ExtrudeGeometry(padlockBodyShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    padlockBodyGeo.center();

    const shackleGeo = new THREE.TorusGeometry(0.19, 0.048, 16, 32, Math.PI);

    return {
      outerFrameGeo,
      emeraldCoreGeo,
      innerRimGeo,
      padlockBodyGeo,
      shackleGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((geo) => geo.dispose());
    };
  }, [geometries]);

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;

    const clampedDelta = Math.min(delta, 0.05);
    const elapsed = state.clock.getElapsedTime();

    // Option A: Central shield & padlock rotate smoothly 360 degrees around vertical Y-axis
    // with gentle floating vertical motion
    if (shieldGroupRef.current) {
      shieldGroupRef.current.rotation.y += clampedDelta * 0.36;
      shieldGroupRef.current.position.y = 1.62 + Math.sin(elapsed * 1.15) * 0.085;
    }

    // Holographic platform rotates independently at a slower counter-rate
    if (platformGroupRef.current) {
      platformGroupRef.current.rotation.y -= clampedDelta * 0.12;
    }

    // Gentle orbital rings around the shield
    if (outerOrbitRef.current) {
      outerOrbitRef.current.rotation.z += clampedDelta * 0.22;
    }
    if (innerOrbitRef.current) {
      innerOrbitRef.current.rotation.z -= clampedDelta * 0.16;
    }

    // Gentle breathing golden/emerald glow
    const breath = 0.5 + 0.5 * Math.sin(elapsed * 1.6);
    if (glowLightRef.current) {
      glowLightRef.current.intensity = 1.45 + breath * 0.65;
    }
    if (auraMeshRef.current) {
      const mat = auraMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.07 + breath * 0.055;
    }
  });

  const goldMaterialProps = {
    color: '#D4AD70',
    metalness: 0.92,
    roughness: 0.18,
    emissive: '#593d12',
    emissiveIntensity: 0.16,
  };

  return (
    <group position={[0, 0, 0]}>
      {/* Central Holographic Circular Platform (rotates slowly and independently) */}
      <group ref={platformGroupRef} position={[0, 0.02, 0]} name="holographic-platform">
        {/* Main dark emerald circular base */}
        <mesh position={[0, 0.11, 0]} receiveShadow={!isSoftwareGl} castShadow={!isSoftwareGl}>
          <cylinderGeometry args={[1.68, 1.82, 0.22, 64]} />
          <meshStandardMaterial color="#173D2D" metalness={0.45} roughness={0.32} />
        </mesh>

        {/* Upper bevel deck */}
        <mesh position={[0, 0.24, 0]} receiveShadow={!isSoftwareGl}>
          <cylinderGeometry args={[1.45, 1.58, 0.08, 64]} />
          <meshStandardMaterial color="#17251D" metalness={0.55} roughness={0.28} />
        </mesh>

        {/* Outer metallic antique-gold platform rim */}
        <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.63, 0.032, 16, 72]} />
          <meshStandardMaterial {...goldMaterialProps} />
        </mesh>

        {/* Glowing holographic concentric rings */}
        <mesh position={[0, 0.285, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.22, 1.27, 64]} />
          <meshBasicMaterial color="#D4AD70" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.286, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 0.96, 64]} />
          <meshBasicMaterial color="#e8c98f" transparent opacity={0.75} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.287, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.61, 48]} />
          <meshBasicMaterial color="#D4AD70" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>

        {/* Center holographic glow disc */}
        <mesh position={[0, 0.288, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.38, 40]} />
          <meshBasicMaterial color="#D4AD70" transparent opacity={0.38} />
        </mesh>

        {/* 4 Emerald/Gold perimeter indicator nodes on the platform skirt */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 1.74, 0.11, Math.sin(angle) * 1.74]}
          >
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#7ae0a8' : '#D4AD70'} />
          </mesh>
        ))}
      </group>

      {/* Subtle holographic vertical energy column */}
      <mesh ref={auraMeshRef} position={[0, 1.55, 0]}>
        <cylinderGeometry args={[1.18, 1.32, 2.55, 40, 1, true]} />
        <meshBasicMaterial
          color="#2c7a56"
          transparent
          opacity={0.09}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Breathing golden illumination above the holographic emitter */}
      <pointLight
        ref={glowLightRef}
        position={[0, 0.85, 0.25]}
        color="#D4AD70"
        intensity={1.7}
        distance={7}
        decay={2}
      />

      {/* Tilted glowing golden orbital rings */}
      <mesh
        ref={outerOrbitRef}
        position={[0, 1.58, 0]}
        rotation={[Math.PI * 0.42, 0.25, 0]}
      >
        <torusGeometry args={[1.65, 0.015, 12, 96]} />
        <meshBasicMaterial color="#D4AD70" transparent opacity={0.72} />
      </mesh>
      <mesh
        ref={innerOrbitRef}
        position={[0, 1.78, 0]}
        rotation={[-Math.PI * 0.44, -0.22, 0]}
      >
        <torusGeometry args={[1.48, 0.012, 12, 96]} />
        <meshBasicMaterial color="#e8c88c" transparent opacity={0.55} />
      </mesh>

      {/* CENTRAL ROTATING SHIELD + GOLDEN PADLOCK (Option A: Continuous 360-degree Y rotation) */}
      <group ref={shieldGroupRef} position={[0, 1.62, 0]} name="central-shield-assembly">
        {/* Outer metallic antique-gold beveled shield frame */}
        <mesh
          geometry={geometries.outerFrameGeo}
          castShadow={!isSoftwareGl}
          receiveShadow={!isSoftwareGl}
        >
          <meshStandardMaterial {...goldMaterialProps} />
        </mesh>

        {/* Inner glass-like emerald shield core */}
        <mesh geometry={geometries.emeraldCoreGeo}>
          <meshPhysicalMaterial
            color="#0F4D32"
            emissive="#072618"
            emissiveIntensity={0.42}
            metalness={0.22}
            roughness={0.09}
            clearcoat={1.0}
            clearcoatRoughness={0.06}
            ior={1.58}
            thickness={isSoftwareGl ? 0 : 0.75}
            transmission={isSoftwareGl ? 0 : 0.35}
            transparent
            opacity={isSoftwareGl ? 0.92 : 1}
          />
        </mesh>

        {/* Recessed emerald/gold inner shield ridge */}
        <mesh geometry={geometries.innerRimGeo}>
          <meshStandardMaterial
            color="#113626"
            metalness={0.48}
            roughness={0.22}
            emissive="#0b2419"
            emissiveIntensity={0.3}
          />
        </mesh>

        {/* Front & Back 3D Golden Padlock Reliefs so 360° rotation is finished from every angle */}
        {[1, -1].map((dir) => (
          <group
            key={dir}
            position={[0, -0.04, dir * 0.16]}
            rotation={[0, dir === 1 ? 0 : Math.PI, 0]}
          >
            {/* Padlock body */}
            <mesh
              geometry={geometries.padlockBodyGeo}
              position={[0, -0.1, 0.06]}
              castShadow={!isSoftwareGl}
            >
              <meshStandardMaterial {...goldMaterialProps} />
            </mesh>

            {/* Padlock shackle arch */}
            <mesh
              geometry={geometries.shackleGeo}
              position={[0, 0.19, 0.06]}
              castShadow={!isSoftwareGl}
            >
              <meshStandardMaterial {...goldMaterialProps} />
            </mesh>

            {/* Vertical shackle stems */}
            <mesh position={[-0.19, 0.15, 0.06]}>
              <cylinderGeometry args={[0.048, 0.048, 0.12, 16]} />
              <meshStandardMaterial {...goldMaterialProps} />
            </mesh>
            <mesh position={[0.19, 0.15, 0.06]}>
              <cylinderGeometry args={[0.048, 0.048, 0.12, 16]} />
              <meshStandardMaterial {...goldMaterialProps} />
            </mesh>

            {/* Dark emerald keyhole circle & slot */}
            <mesh position={[0, -0.06, 0.155]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.03, 20]} />
              <meshStandardMaterial color="#11291E" roughness={0.6} metalness={0.2} />
            </mesh>
            <mesh position={[0, -0.16, 0.155]}>
              <boxGeometry args={[0.045, 0.13, 0.03]} />
              <meshStandardMaterial color="#11291E" roughness={0.6} metalness={0.2} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
