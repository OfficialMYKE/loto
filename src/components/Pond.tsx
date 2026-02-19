"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sparkles, OrthographicCamera } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import React, { Suspense, useRef, useMemo } from "react";
import * as THREE from "three";

function GrassTile({ position }: { position: [number, number, number] }) {
  const elements = useMemo(() => {
    const rockCount = Math.floor(Math.random() * 3);
    const reedCount = Math.random() > 0.7 ? 1 : 0;

    const rocks = Array.from({ length: rockCount }).map(() => ({
      x: (Math.random() - 0.5) * 0.7,
      z: (Math.random() - 0.5) * 0.7,
      scale: Math.random() * 0.08 + 0.04,
      rot: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
    }));

    const reeds = Array.from({ length: reedCount }).map(() => ({
      x: (Math.random() - 0.5) * 0.6,
      z: (Math.random() - 0.5) * 0.6,
      scaleY: Math.random() * 0.2 + 0.2,
    }));

    return { rocks, reeds };
  }, []);

  return (
    <group position={position}>
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <boxGeometry args={[1, 0.9, 1]} />
        <meshStandardMaterial color="#8D6E63" roughness={1} />
      </mesh>
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[1, 0.1, 1]} />
        <meshStandardMaterial color="#8BC34A" roughness={1} metalness={0} />
      </mesh>

      {elements.rocks.map((r, i) => (
        <mesh
          key={`r-${i}`}
          position={[r.x, 0.1, r.z]}
          rotation={r.rot as any}
          scale={r.scale}
        >
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#B0BEC5" roughness={0.8} />
        </mesh>
      ))}

      {elements.reeds.map((r, i) => (
        <group key={`reed-${i}`} position={[r.x, 0.1, r.z]}>
          <mesh position={[-0.05, r.scaleY / 2, 0]} rotation={[0, 0, 0.1]}>
            <cylinderGeometry args={[0.015, 0.015, r.scaleY, 5]} />
            <meshStandardMaterial color="#7CB342" roughness={0.8} />
          </mesh>
          <mesh
            position={[0.05, r.scaleY / 2.2, 0.05]}
            rotation={[0.1, 0, -0.1]}
          >
            <cylinderGeometry args={[0.015, 0.015, r.scaleY * 0.8, 5]} />
            <meshStandardMaterial color="#7CB342" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function WaterTile({ position }: { position: [number, number, number] }) {
  const waterRef = useRef<THREE.Mesh>(null);
  const [x, y, z] = position;

  const hovered = useRef(false);
  const isAlternate = Math.abs(x + z) % 2 === 1;

  useFrame((state) => {
    if (waterRef.current) {
      const offset = (x + z) * 0.3;
      const waveY =
        -0.15 + Math.sin(state.clock.elapsedTime * 1.5 + offset) * 0.04;

      const targetY = hovered.current ? waveY - 0.04 : waveY;
      waterRef.current.position.y = THREE.MathUtils.lerp(
        waterRef.current.position.y,
        targetY,
        0.15,
      );
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, -0.65, 0]}>
        <boxGeometry args={[1, 0.5, 1]} />
        <meshStandardMaterial
          color={isAlternate ? "#4E342E" : "#5D4037"}
          roughness={1}
        />
      </mesh>

      <mesh
        ref={waterRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          hovered.current = true;
        }}
        onPointerOut={(e) => {
          hovered.current = false;
        }}
      >
        <boxGeometry args={[1, 0.4, 1]} />
        <meshStandardMaterial
          color={isAlternate ? "#0288D1" : "#29B6F6"}
          roughness={1}
          metalness={0}
        />
      </mesh>
    </group>
  );
}

export default function Pond({ children }: { children: React.ReactNode }) {
  const gridSize = 11;
  const tiles = [];
  const offset = (gridSize - 1) / 2;

  for (let x = 0; x < gridSize; x++) {
    for (let z = 0; z < gridSize; z++) {
      const worldX = x - offset;
      const worldZ = z - offset;
      const isBorder =
        x === 0 || x === gridSize - 1 || z === 0 || z === gridSize - 1;

      if (isBorder) {
        tiles.push(
          <GrassTile key={`g-${x}-${z}`} position={[worldX, 0, worldZ]} />,
        );
      } else {
        tiles.push(
          <WaterTile key={`w-${x}-${z}`} position={[worldX, 0, worldZ]} />,
        );
      }
    }
  }

  return (
    /* ESTILOS EN LÍNEA: A prueba de fallos de Tailwind */
    <div
      style={{
        width: "100%",
        height: "100vh",
        backgroundColor: "#FFF8E1",
        overflow: "hidden",
      }}
    >
      <Canvas shadows>
        <color attach="background" args={["#FFF8E1"]} />
        <OrthographicCamera makeDefault position={[15, 15, 15]} zoom={40} />
        <fog attach="fog" args={["#FFF8E1", 30, 60]} />

        <Suspense fallback={null}>
          <ambientLight intensity={1.2} color="#FFF8E1" />
          <directionalLight
            position={[20, 20, 20]}
            intensity={0.5}
            color="#FFF59D"
          />

          <EffectComposer>
            <Bloom
              luminanceThreshold={2}
              luminanceSmoothing={0.1}
              intensity={1.5}
              mipmapBlur
            />
          </EffectComposer>

          <Sparkles
            count={80}
            scale={[12, 4, 12]}
            size={3}
            speed={0.2}
            color="#FFF59D"
            opacity={0.8}
            position={[0, 1, 0]}
          />

          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minZoom={20}
            maxZoom={80}
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 2.1}
            autoRotate
            autoRotateSpeed={0.2}
          />

          <group position={[0, -0.5, 0]}>
            {tiles}
            {children}
            <mesh position={[0, -1.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[12, 12]} />
              <meshBasicMaterial color="black" transparent opacity={0.2} />
            </mesh>
          </group>
        </Suspense>
      </Canvas>
    </div>
  );
}
