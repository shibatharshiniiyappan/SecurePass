import React, { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  createCloudShape,
  createLaptopScreenTexture,
  createRoundedRectShape,
} from './materials';

interface SurroundingNodesProps {
  isSoftwareGl: boolean;
}

const GOLD_MAT = {
  color: '#D4AD70',
  metalness: 0.9,
  roughness: 0.2,
  emissive: '#4d330e',
  emissiveIntensity: 0.15,
};

const DARK_EMERALD_MAT = {
  color: '#173D2D',
  metalness: 0.42,
  roughness: 0.34,
};

const DEEP_CHASSIS_MAT = {
  color: '#13271E',
  metalness: 0.5,
  roughness: 0.3,
};

interface PedestalBaseProps {
  position: [number, number, number];
  isSoftwareGl: boolean;
  children: React.ReactNode;
}

const PedestalBase: React.FC<PedestalBaseProps> = ({
  position,
  isSoftwareGl,
  children,
}) => {
  const { baseGeo, trimGeo } = useMemo(() => {
    const baseShape = createRoundedRectShape(1.52, 1.52, 0.22);
    const bGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    bGeo.rotateX(-Math.PI / 2);

    const trimShape = createRoundedRectShape(1.56, 1.56, 0.23);
    const tGeo = new THREE.ExtrudeGeometry(trimShape, {
      depth: 0.025,
      bevelEnabled: false,
    });
    tGeo.rotateX(-Math.PI / 2);

    return { baseGeo: bGeo, trimGeo: tGeo };
  }, []);

  useEffect(() => {
    return () => {
      baseGeo.dispose();
      trimGeo.dispose();
    };
  }, [baseGeo, trimGeo]);

  return (
    <group position={position}>
      {/* Gold base trim */}
      <mesh geometry={trimGeo} position={[0, 0.02, 0]}>
        <meshStandardMaterial {...GOLD_MAT} />
      </mesh>
      {/* Emerald rounded square pedestal */}
      <mesh
        geometry={baseGeo}
        position={[0, 0.03, 0]}
        receiveShadow={!isSoftwareGl}
        castShadow={!isSoftwareGl}
      >
        <meshStandardMaterial {...DEEP_CHASSIS_MAT} />
      </mesh>
      {/* Subtle gold top bevel line */}
      <mesh geometry={trimGeo} position={[0, 0.22, 0]} scale={[0.96, 1, 0.96]}>
        <meshStandardMaterial color="#2a5942" metalness={0.5} roughness={0.28} />
      </mesh>
      <group position={[0, 0.245, 0]}>{children}</group>
    </group>
  );
};

interface MiniPadlockProps {
  position: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
}

const MiniPadlock: React.FC<MiniPadlockProps> = ({
  position,
  scale = 1,
  rotation = [0, 0, 0],
}) => {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      <mesh position={[0, 0.13, 0]}>
        <boxGeometry args={[0.26, 0.22, 0.09]} />
        <meshStandardMaterial {...GOLD_MAT} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <torusGeometry args={[0.085, 0.024, 12, 24, Math.PI]} />
        <meshStandardMaterial {...GOLD_MAT} />
      </mesh>
      <mesh position={[0, 0.12, 0.05]}>
        <cylinderGeometry args={[0.024, 0.024, 0.015, 12]} />
        <meshStandardMaterial color="#11291E" />
      </mesh>
    </group>
  );
};

export const SurroundingNodes: React.FC<SurroundingNodesProps> = ({ isSoftwareGl }) => {
  const screenTexture = useMemo(() => createLaptopScreenTexture(), []);

  const customGeometries = useMemo(() => {
    // Cloud geometry
    const cloudShape = createCloudShape(0.68);
    const cloudBodyGeo = new THREE.ExtrudeGeometry(cloudShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 24,
    });
    cloudBodyGeo.center();

    // Mini shield badge for cloud
    const miniShieldShape = new THREE.Shape();
    miniShieldShape.moveTo(0, 0.28);
    miniShieldShape.quadraticCurveTo(0.14, 0.24, 0.22, 0.21);
    miniShieldShape.bezierCurveTo(0.22, 0.02, 0.16, -0.16, 0, -0.27);
    miniShieldShape.bezierCurveTo(-0.16, -0.16, -0.22, 0.02, -0.22, 0.21);
    miniShieldShape.quadraticCurveTo(-0.14, 0.24, 0, 0.28);
    const miniShieldGeo = new THREE.ExtrudeGeometry(miniShieldShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    miniShieldGeo.center();

    // Document card with folded corner
    const docShape = new THREE.Shape();
    docShape.moveTo(-0.38, -0.48);
    docShape.lineTo(0.38, -0.48);
    docShape.lineTo(0.38, 0.28);
    docShape.lineTo(0.18, 0.48);
    docShape.lineTo(-0.38, 0.48);
    docShape.closePath();

    const docGeo = new THREE.ExtrudeGeometry(docShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    docGeo.center();

    // Glowing PCB connecting tubes from the 5 stationary pedestals to central platform
    const paths: THREE.Vector3[][] = [
      // Laptop (top-left) -> central platform
      [
        new THREE.Vector3(-2.3, 0.05, -1.55),
        new THREE.Vector3(-1.85, 0.05, -1.55),
        new THREE.Vector3(-1.32, 0.05, -1.02),
      ],
      // Cloud (top-right) -> central platform
      [
        new THREE.Vector3(2.3, 0.05, -1.55),
        new THREE.Vector3(1.85, 0.05, -1.55),
        new THREE.Vector3(1.32, 0.05, -1.02),
      ],
      // Locked Document (bottom-left) -> central platform
      [
        new THREE.Vector3(-2.25, 0.05, 1.35),
        new THREE.Vector3(-1.75, 0.05, 1.35),
        new THREE.Vector3(-1.28, 0.05, 0.88),
      ],
      // Server Stack (bottom-right) -> central platform
      [
        new THREE.Vector3(2.25, 0.05, 1.35),
        new THREE.Vector3(1.75, 0.05, 1.35),
        new THREE.Vector3(1.28, 0.05, 0.88),
      ],
      // Database (bottom-center) -> central platform + side branches
      [
        new THREE.Vector3(0, 0.05, 2.2),
        new THREE.Vector3(0, 0.05, 1.65),
      ],
      // Left branch between doc & database
      [
        new THREE.Vector3(-2.3, 0.05, 1.9),
        new THREE.Vector3(-1.55, 0.05, 2.55),
        new THREE.Vector3(-0.78, 0.05, 2.55),
      ],
      // Right branch between server & database
      [
        new THREE.Vector3(2.3, 0.05, 1.9),
        new THREE.Vector3(1.55, 0.05, 2.55),
        new THREE.Vector3(0.78, 0.05, 2.55),
      ],
    ];

    const traceGeos = paths.map((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05);
      return new THREE.TubeGeometry(curve, 24, 0.022, 8, false);
    });

    const junctionNodes: Array<[number, number, number]> = [
      [-1.85, 0.06, -1.55],
      [1.85, 0.06, -1.55],
      [-1.75, 0.06, 1.35],
      [1.75, 0.06, 1.35],
      [-1.55, 0.06, 2.55],
      [1.55, 0.06, 2.55],
    ];

    return {
      cloudBodyGeo,
      miniShieldGeo,
      docGeo,
      traceGeos,
      junctionNodes,
    };
  }, []);

  useEffect(() => {
    return () => {
      screenTexture.dispose();
      customGeometries.cloudBodyGeo.dispose();
      customGeometries.miniShieldGeo.dispose();
      customGeometries.docGeo.dispose();
      customGeometries.traceGeos.forEach((g) => g.dispose());
    };
  }, [screenTexture, customGeometries]);

  return (
    <group name="surrounding-nodes">
      {/* Glowing golden PCB connecting traces */}
      {customGeometries.traceGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            color="#D4AD70"
            emissive="#D4AD70"
            emissiveIntensity={0.85}
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>
      ))}

      {/* Glowing golden junction dots */}
      {customGeometries.junctionNodes.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.052, 12, 12]} />
          <meshBasicMaterial color="#f0d59c" />
        </mesh>
      ))}

      {/* 1. TOP-LEFT (Stationary): 3D Laptop with </> code symbol */}
      <PedestalBase position={[-3.05, 0, -1.95]} isSoftwareGl={isSoftwareGl}>
        <group rotation={[0, 0.56, 0]} position={[0, 0.02, 0]}>
          {/* Laptop base chassis */}
          <mesh position={[0, 0.035, 0.1]} castShadow={!isSoftwareGl}>
            <boxGeometry args={[1.02, 0.06, 0.72]} />
            <meshStandardMaterial {...GOLD_MAT} />
          </mesh>
          <mesh position={[0, 0.068, 0.1]}>
            <boxGeometry args={[0.96, 0.015, 0.66]} />
            <meshStandardMaterial {...DARK_EMERALD_MAT} />
          </mesh>
          {/* Keyboard recessed deck */}
          <mesh position={[0, 0.078, 0.02]}>
            <boxGeometry args={[0.82, 0.01, 0.34]} />
            <meshStandardMaterial color="#0f251b" roughness={0.6} />
          </mesh>
          {/* Keyboard key rows accent */}
          {[-0.09, -0.02, 0.05, 0.12].map((zOffset, idx) => (
            <mesh key={idx} position={[0, 0.085, zOffset]}>
              <boxGeometry args={[0.74, 0.008, 0.038]} />
              <meshStandardMaterial color="#D4AD70" metalness={0.7} roughness={0.35} />
            </mesh>
          ))}
          {/* Trackpad */}
          <mesh position={[0, 0.08, 0.28]}>
            <boxGeometry args={[0.28, 0.008, 0.15]} />
            <meshStandardMaterial color="#1f4d38" roughness={0.35} />
          </mesh>

          {/* Hinged laptop display lid */}
          <group position={[0, 0.07, -0.25]} rotation={[-0.22, 0, 0]}>
            <mesh position={[0, 0.36, 0]} castShadow={!isSoftwareGl}>
              <boxGeometry args={[1.02, 0.7, 0.045]} />
              <meshStandardMaterial {...GOLD_MAT} />
            </mesh>
            {/* Code screen canvas texture */}
            <mesh position={[0, 0.36, 0.026]}>
              <planeGeometry args={[0.92, 0.6]} />
              <meshBasicMaterial map={screenTexture} />
            </mesh>
          </group>
        </group>
      </PedestalBase>

      {/* 2. TOP-RIGHT (Stationary): Cloud Security Infrastructure */}
      <PedestalBase position={[3.05, 0, -1.95]} isSoftwareGl={isSoftwareGl}>
        <group rotation={[0, -0.52, 0]} position={[0, 0.56, 0]}>
          {/* Gold outer cloud rim */}
          <mesh geometry={customGeometries.cloudBodyGeo} scale={[1.06, 1.06, 0.9]}>
            <meshStandardMaterial {...GOLD_MAT} />
          </mesh>
          {/* Deep emerald cloud core */}
          <mesh geometry={customGeometries.cloudBodyGeo} position={[0, 0, 0.02]}>
            <meshStandardMaterial {...DARK_EMERALD_MAT} />
          </mesh>

          {/* 3 embedded server rack bars inside the cloud */}
          {[0.14, 0, -0.14].map((yPos, idx) => (
            <group key={idx} position={[-0.08, yPos, 0.165]}>
              <mesh>
                <boxGeometry args={[0.48, 0.078, 0.035]} />
                <meshStandardMaterial {...GOLD_MAT} />
              </mesh>
              <mesh position={[-0.17, 0, 0.022]}>
                <sphereGeometry args={[0.018, 10, 10]} />
                <meshBasicMaterial color="#8ce0b3" />
              </mesh>
            </group>
          ))}

          {/* Mini security shield badge on lower right of cloud */}
          <group position={[0.45, -0.16, 0.2]}>
            <mesh geometry={customGeometries.miniShieldGeo} scale={[1.15, 1.15, 0.85]}>
              <meshStandardMaterial {...GOLD_MAT} />
            </mesh>
            <mesh geometry={customGeometries.miniShieldGeo} position={[0, 0, 0.015]}>
              <meshStandardMaterial {...DARK_EMERALD_MAT} />
            </mesh>
          </group>
        </group>
      </PedestalBase>

      {/* 3. BOTTOM-LEFT (Stationary): Locked Document */}
      <PedestalBase position={[-3.05, 0, 1.55]} isSoftwareGl={isSoftwareGl}>
        <group rotation={[0, 0.58, 0]} position={[0, 0.56, 0]}>
          {/* Gold outer document edge */}
          <mesh geometry={customGeometries.docGeo} scale={[1.06, 1.05, 0.88]}>
            <meshStandardMaterial {...GOLD_MAT} />
          </mesh>
          {/* Dark emerald document body */}
          <mesh geometry={customGeometries.docGeo} position={[0, 0, 0.015]}>
            <meshStandardMaterial {...DARK_EMERALD_MAT} />
          </mesh>

          {/* Document golden text line bars */}
          {[0.2, 0.07, -0.06, -0.19].map((yPos, idx) => (
            <mesh key={idx} position={[-0.05, yPos, 0.062]}>
              <boxGeometry args={[idx === 3 ? 0.34 : 0.46, 0.035, 0.015]} />
              <meshStandardMaterial {...GOLD_MAT} />
            </mesh>
          ))}

          {/* Miniature golden padlock mounted at bottom right */}
          <MiniPadlock position={[0.26, -0.34, 0.09]} scale={0.9} />
        </group>
      </PedestalBase>

      {/* 4. BOTTOM-RIGHT (Stationary): 3-Tier Server Stack */}
      <PedestalBase position={[3.05, 0, 1.55]} isSoftwareGl={isSoftwareGl}>
        <group rotation={[0, -0.52, 0]} position={[0, 0.04, 0]}>
          {[0, 0.28, 0.56].map((yPos, tier) => (
            <group key={tier} position={[0, yPos, 0]}>
              {/* Chamfered emerald server blade */}
              <RoundedBox
                args={[0.92, 0.2, 0.92]}
                radius={0.04}
                smoothness={3}
                position={[0, 0.1, 0]}
                castShadow={!isSoftwareGl}
              >
                <meshStandardMaterial {...DEEP_CHASSIS_MAT} />
              </RoundedBox>
              {/* Gold horizontal top frame */}
              <RoundedBox
                args={[0.95, 0.028, 0.95]}
                radius={0.012}
                smoothness={2}
                position={[0, 0.2, 0]}
              >
                <meshStandardMaterial {...GOLD_MAT} />
              </RoundedBox>
              {/* Front glowing emerald/gold LEDs */}
              {[-0.26, -0.16, -0.06].map((xLed, ledIdx) => (
                <mesh key={ledIdx} position={[xLed, 0.1, 0.47]}>
                  <sphereGeometry args={[0.024, 10, 10]} />
                  <meshBasicMaterial color={ledIdx === 0 ? '#8ce0b3' : '#D4AD70'} />
                </mesh>
              ))}
              {/* Vent grille accent */}
              <mesh position={[0.2, 0.1, 0.465]}>
                <boxGeometry args={[0.28, 0.05, 0.015]} />
                <meshStandardMaterial color="#244B38" />
              </mesh>
            </group>
          ))}
        </group>
      </PedestalBase>

      {/* 5. BOTTOM-CENTER (Stationary): Secure Database Cylinder */}
      <PedestalBase position={[0, 0, 2.95]} isSoftwareGl={isSoftwareGl}>
        <group position={[0, 0.02, 0]}>
          {/* 3-tier emerald cylinder body */}
          {[0.12, 0.36, 0.6].map((yPos, idx) => (
            <group key={idx} position={[0, yPos, 0]}>
              <mesh castShadow={!isSoftwareGl}>
                <cylinderGeometry args={[0.48, 0.48, 0.2, 40]} />
                <meshStandardMaterial {...DARK_EMERALD_MAT} />
              </mesh>
              <mesh position={[0, 0.105, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.48, 0.022, 12, 48]} />
                <meshStandardMaterial {...GOLD_MAT} />
              </mesh>
            </group>
          ))}
          {/* Top cap emerald + gold trim */}
          <mesh position={[0, 0.71, 0]}>
            <cylinderGeometry args={[0.44, 0.44, 0.02, 40]} />
            <meshStandardMaterial color="#1f583e" metalness={0.45} roughness={0.25} />
          </mesh>

          {/* Front golden padlock */}
          <MiniPadlock position={[0, 0.18, 0.51]} scale={0.95} />
        </group>
      </PedestalBase>
    </group>
  );
};
