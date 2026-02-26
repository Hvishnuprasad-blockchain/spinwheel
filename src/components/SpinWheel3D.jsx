import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { ALL_THEMES, POWER_UPS } from '../store/gameStore';

// ─── Vibrant alternating color palette for 20 segments ───────────────────────
const SEGMENT_COLORS = [
    '#FF3D71', '#00D68F', '#3366FF', '#FFAA00', '#FF708D',
    '#00B8D9', '#6600CC', '#20B2AA', '#FF4500', '#32CD32',
    '#9400D3', '#FFD700', '#4169E1', '#FF1493', '#00FA9A',
    '#8A2BE2', '#DC143C', '#00BFFF', '#ADFF2F', '#FF8C00',
];

// ─── Single wheel segment ─────────────────────────────────────────────────────
function WheelSegment({ index, total, theme, powerUpId }) {
    const anglePerSegment = (Math.PI * 2) / total;
    const startAngle = index * anglePerSegment;
    const midAngle = startAngle + anglePerSegment / 2;

    // Build wedge shape
    const shape = useMemo(() => {
        const s = new THREE.Shape();
        const r = 7.2; // Massive radius
        s.moveTo(0, 0);
        s.absarc(0, 0, r, startAngle, startAngle + anglePerSegment, false);
        s.lineTo(0, 0);
        return s;
    }, [startAngle, anglePerSegment]);

    const segColor = SEGMENT_COLORS[index % SEGMENT_COLORS.length];
    const isGoldenSeg = powerUpId === 'golden_spin';
    const power = powerUpId ? POWER_UPS.find(p => p.id === powerUpId) : null;

    // Icon and number positions - Adjusted for radius 7.2
    const iconRadius = 5.4;
    const numRadius = 6.6;
    const powerRadius = 3.2; // Closer to hub for power indicator

    const iconX = Math.cos(midAngle) * iconRadius;
    const iconY = Math.sin(midAngle) * iconRadius;
    const numX = Math.cos(midAngle) * numRadius;
    const numY = Math.sin(midAngle) * numRadius;
    const pwrX = Math.cos(midAngle) * powerRadius;
    const pwrY = Math.sin(midAngle) * powerRadius;

    // Rotation so text is upright along the spoke
    const textRot = midAngle + Math.PI / 2;

    return (
        <group>
            {/* Wedge fill */}
            <mesh>
                <shapeGeometry args={[shape]} />
                <meshStandardMaterial
                    color={isGoldenSeg ? '#FFF176' : segColor}
                    emissive={isGoldenSeg ? '#F59E0B' : segColor}
                    emissiveIntensity={isGoldenSeg ? 0.35 : 0.06}
                    metalness={0.05}
                    roughness={0.6}
                />
            </mesh>

            {/* Power Background Glow */}
            {power && (
                <mesh position={[0, 0, 0.01]}>
                    <shapeGeometry args={[shape]} />
                    <meshStandardMaterial
                        color={power.color}
                        transparent
                        opacity={0.15}
                        emissive={power.color}
                        emissiveIntensity={0.6}
                    />
                </mesh>
            )}

            {/* Bright white divider line */}
            <line>
                <bufferGeometry attach="geometry" {...buildLine(startAngle, 4.15)} />
                <lineBasicMaterial color="#ffffff" opacity={0.9} transparent />
            </line>

            {/* Segment number */}
            <Text
                position={[numX, numY, 0.12]}
                rotation={[0, 0, textRot]}
                fontSize={0.19}
                color="#1e1b4b"
                anchorX="center"
                anchorY="middle"
                outlineWidth={0.025}
                outlineColor="#ffffff"
            >
                {String(index + 1)}
            </Text>

            {/* Large theme icon */}
            <Text
                position={[iconX, iconY, 0.12]}
                rotation={[0, 0, textRot]}
                fontSize={0.38}
                anchorX="center"
                anchorY="middle"
            >
                {theme.icon}
            </Text>

            {/* POWER CARD BADGE */}
            {power && (
                <group position={[pwrX, pwrY, 0.15]}>
                    <mesh rotation={[0, 0, textRot]}>
                        <circleGeometry args={[0.22, 16]} />
                        <meshStandardMaterial color={power.color} emissive={power.color} emissiveIntensity={0.8} />
                    </mesh>
                    <Text
                        rotation={[0, 0, textRot]}
                        fontSize={0.24}
                        anchorX="center"
                        anchorY="middle"
                        position={[0, 0, 0.01]}
                    >
                        {power.icon}
                    </Text>
                </group>
            )}
        </group>
    );
}

function buildLine(angle, radius) {
    const pts = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(angle) * 7.3, Math.sin(angle) * 7.3, 0),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
}

// ─── Rotating assembly ────────────────────────────────────────────────────────
function RotatingWheel({ rotationAngle, assignedPowerUps, isGolden }) {
    const groupRef = useRef();

    useFrame(() => {
        if (groupRef.current) {
            groupRef.current.rotation.z = (rotationAngle * Math.PI) / 180;
        }
    });

    return (
        <group ref={groupRef}>
            {/* Outer decorative rim */}
            <mesh position={[0, 0, -0.08]}>
                <ringGeometry args={[7.2, 7.8, 64]} />
                <meshStandardMaterial
                    color={isGolden ? '#F59E0B' : '#3730a3'}
                    emissive={isGolden ? '#FDE68A' : '#6366f1'}
                    emissiveIntensity={isGolden ? 0.7 : 0.45}
                    metalness={0.7}
                    roughness={0.2}
                />
            </mesh>

            {/* Thin inner accent ring */}
            <mesh position={[0, 0, -0.03]}>
                <ringGeometry args={[7.15, 7.25, 64]} />
                <meshStandardMaterial
                    color="#ffffff"
                    emissive="#ffffff"
                    emissiveIntensity={0.5}
                />
            </mesh>

            {/* All 20 segments */}
            {ALL_THEMES.map((theme, i) => (
                <WheelSegment
                    key={theme.id}
                    index={i}
                    total={ALL_THEMES.length}
                    theme={theme}
                    powerUpId={assignedPowerUps[i]}
                    isGolden={isGolden}
                />
            ))}

            {/* Centre hub */}
            <mesh position={[0, 0, 0.15]}>
                <circleGeometry args={[0.65, 32]} />
                <meshStandardMaterial
                    color={isGolden ? '#FEF3C7' : '#ffffff'}
                    emissive={isGolden ? '#F59E0B' : '#818cf8'}
                    emissiveIntensity={isGolden ? 0.9 : 0.55}
                    metalness={0.6}
                    roughness={0.2}
                />
            </mesh>
            <Text
                position={[0, 0, 0.26]}
                fontSize={0.17}
                color={isGolden ? '#78350f' : '#3730a3'}
                anchorX="center"
                anchorY="middle"
                outlineWidth={0.012}
                outlineColor="#ffffff"
            >
                SPIN
            </Text>
        </group>
    );
}

function Pointer({ isGolden }) {
    return (
        <group position={[0, 8.4, 0.4]}>
            {/* Arrow body */}
            <mesh rotation={[0, 0, Math.PI]}>
                <coneGeometry args={[0.6, 1.4, 4]} />
                <meshStandardMaterial
                    color={isGolden ? '#D50000' : '#FF1744'}
                    emissive={isGolden ? '#FF1744' : '#FF5252'}
                    emissiveIntensity={2.5}
                    metalness={0.7}
                    roughness={0.1}
                />
            </mesh>
        </group>
    );
}

// ─── Lighting — bright & neutral for light theme ──────────────────────────────
function SceneLighting({ isGolden }) {
    return (
        <>
            <ambientLight intensity={isGolden ? 1.2 : 1.0} />
            <directionalLight
                position={[0, 0, 10]}
                intensity={isGolden ? 2.2 : 1.8}
                color={isGolden ? '#FEF3C7' : '#ffffff'}
            />
            <pointLight position={[-6, 6, 5]} intensity={0.6} color="#c4b5fd" />
            <pointLight position={[6, -6, 5]} intensity={0.6} color="#67e8f9" />
            {isGolden && (
                <pointLight position={[0, 0, 5]} intensity={2.5} color="#F59E0B" />
            )}
        </>
    );
}

// ─── Delicate floating particles ──────────────────────────────────────────────
function Particle({ position, color }) {
    const ref = useRef();
    const speed = useMemo(() => 0.003 + Math.random() * 0.004, []);
    const off = useMemo(() => Math.random() * Math.PI * 2, []);

    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.position.y =
                position[1] + Math.sin(clock.elapsedTime * speed * 55 + off) * 0.25;
            ref.current.material.opacity =
                0.15 + 0.3 * Math.abs(Math.sin(clock.elapsedTime * speed * 25 + off));
        }
    });

    return (
        <mesh ref={ref} position={position}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={0.6}
                transparent
                opacity={0.25}
            />
        </mesh>
    );
}

function Particles({ isGolden }) {
    const palette = isGolden
        ? ['#FDE68A', '#FCD34D', '#FBBF24', '#FEF3C7']
        : ['#a5b4fc', '#67e8f9', '#f9a8d4', '#86efac', '#c4b5fd'];

    const items = useMemo(
        () =>
            Array.from({ length: 18 }, (_, i) => ({
                pos: [
                    (Math.random() - 0.5) * 15,
                    (Math.random() - 0.5) * 10,
                    -1.5 + Math.random() * 1.5,
                ],
                color: palette[i % palette.length],
            })),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
    );

    return (
        <>
            {items.map((p, i) => (
                <Particle key={i} position={p.pos} color={p.color} />
            ))}
        </>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function SpinWheel3D({ rotationAngle, assignedPowerUps, isGolden }) {
    return (
        <div className="w-full h-full">
            <Canvas
                camera={{ position: [0, 0, 18.5], fov: 50 }}
                gl={{ antialias: true, alpha: true }}
                dpr={[1, 2]}
            >
                <SceneLighting isGolden={isGolden} />
                <Particles isGolden={isGolden} />
                <RotatingWheel
                    rotationAngle={rotationAngle}
                    assignedPowerUps={assignedPowerUps}
                    isGolden={isGolden}
                />
                <Pointer isGolden={isGolden} />
            </Canvas>
        </div>
    );
}
