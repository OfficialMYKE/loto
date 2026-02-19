"use client";

import { useFrame } from "@react-three/fiber";
import { useCursor, Html } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";

export default function LotusFlower({
  id,
  gridX = 0,
  gridZ = 0,
  title = "Un nuevo logro",
  category = "rosa", // Recibimos la nueva categoría
  onFlowerClick,
}: {
  id: number;
  gridX?: number;
  gridZ?: number;
  title?: string;
  category?: string;
  onFlowerClick?: (id: number, title: string, category: string) => void;
}) {
  const flowerGroupRef = useRef<THREE.Group>(null);
  const breathRef = useRef<THREE.Group>(null);

  const [hovered, setHover] = useState(false);
  const [spinTarget, setSpinTarget] = useState(0);
  const currentY = useRef(5);

  useCursor(hovered);

  // Lógica para definir los colores según la categoría
  const getColors = (cat: string) => {
    switch (cat) {
      case "azul":
        return { base: "#42A5F5", glow: "#BBDEFB" }; // Azul Místico
      case "dorado":
        return { base: "#FFCA28", glow: "#FFF8E1" }; // Dorado Épico
      case "rosa":
      default:
        return { base: "#F48FB1", glow: "#FCE4EC" }; // Rosa Clásico
    }
  };

  const colors = getColors(category);

  useFrame((state, delta) => {
    if (flowerGroupRef.current) {
      if (currentY.current > 0.051) {
        currentY.current = THREE.MathUtils.lerp(currentY.current, 0.05, 0.1);
      }
      const offset = (gridX + gridZ) * 0.3;
      const wave = Math.sin(state.clock.elapsedTime * 1.5 + offset) * 0.04;
      flowerGroupRef.current.position.y = currentY.current + wave;

      const targetScale = hovered ? 1.6 : 1.3;
      flowerGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(flowerGroupRef.current.scale.x, targetScale, 0.15),
      );

      if (spinTarget > 0) {
        flowerGroupRef.current.rotation.y += delta * 15;
        setSpinTarget(spinTarget - delta * 15);
      } else {
        flowerGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          flowerGroupRef.current.rotation.y,
          0,
          0.1,
        );
      }
    }

    if (breathRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.06;
      breathRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group
      ref={flowerGroupRef}
      position={[gridX, 0, gridZ]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={(e) => {
        setHover(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        setSpinTarget(Math.PI * 2);
        if (onFlowerClick) {
          onFlowerClick(id, title, category);
        }
      }}
    >
      <Html
        position={[0, 0.8, 0]}
        center
        zIndexRange={[100, 0]}
        style={{
          transition: "all 0.2s ease",
          opacity: hovered ? 1 : 0,
          transform: hovered ? "translateY(0)" : "translateY(10px)",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            padding: "6px 16px",
            borderRadius: "20px",
            color: "#4E342E",
            fontWeight: "bold",
            fontSize: "14px",
            whiteSpace: "nowrap",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            border: `2px solid ${colors.base}`,
            fontFamily: "sans-serif",
          }}
        >
          {title}
        </div>
      </Html>

      <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 8, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.05, 8]} />
        <meshStandardMaterial color="#689F38" roughness={1} />
      </mesh>

      {/* Aplicamos los colores dinámicos al brillo interno */}
      <group ref={breathRef} position={[0, 0.1, 0]}>
        <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.25, 0.2, 6]} />
          <meshStandardMaterial
            color={colors.base}
            emissive={colors.base}
            emissiveIntensity={hovered ? 2 : 1.2}
            roughness={1}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <coneGeometry args={[0.15, 0.25, 6]} />
          <meshStandardMaterial
            color={colors.glow}
            emissive={colors.glow}
            emissiveIntensity={hovered ? 3 : 2}
            roughness={1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
