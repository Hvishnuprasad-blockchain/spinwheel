import React, { useCallback, useEffect, useState } from 'react';
import Particles from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

/**
 * Animated background particle field.
 * Uses tsParticles for GPU-accelerated particles.
 */
export default function BackgroundParticles({ isGolden = false }) {
    const [init, setInit] = useState(false);

    const particlesInit = useCallback(async (engine) => {
        await loadSlim(engine);
        setInit(true);
    }, []);

    const options = {
        background: { color: { value: 'transparent' } },
        fpsLimit: 60,
        interactivity: {
            events: {
                onHover: { enable: true, mode: 'repulse' },
                resize: true,
            },
            modes: {
                repulse: { distance: 80, duration: 0.4 },
            },
        },
        particles: {
            color: {
                value: isGolden
                    ? ['#F59E0B', '#FDE68A', '#FCD34D', '#FBBF24']
                    : ['#a5b4fc', '#67e8f9', '#f9a8d4', '#86efac', '#c4b5fd'],
            },
            links: {
                color: isGolden ? '#F59E0B40' : '#a5b4fc50',
                distance: 130,
                enable: true,
                opacity: 0.25,
                width: 1,
            },
            move: {
                direction: 'none',
                enable: true,
                outModes: { default: 'bounce' },
                random: true,
                speed: isGolden ? 1.5 : 0.8,
                straight: false,
            },
            number: {
                density: { enable: true, area: 900 },
                value: isGolden ? 90 : 60,
            },
            opacity: {
                value: { min: 0.15, max: 0.55 },
                animation: { enable: true, speed: 1.2, minimumValue: 0.1 },
            },
            shape: { type: 'circle' },
            size: {
                value: { min: 1.5, max: isGolden ? 5 : 3.5 },
                animation: { enable: true, speed: 2, minimumValue: 0.5 },
            },
        },
        detectRetina: true,
    };

    return (
        <Particles
            id="tsparticles"
            init={particlesInit}
            options={options}
            className="absolute inset-0 z-0 pointer-events-none"
        />
    );
}
