import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../store/gameStore';

/**
 * Full-screen dramatic overlay that fires during a Golden Spin trigger.
 * Shows an epic animation before the second spin starts, then auto-advances.
 */
export default function GoldenSpinOverlay({ onReady }) {
    const { animationState, goldenFirstTheme } = useGameStore();
    const isVisible = animationState === 'golden';

    // Auto-advance after animation plays (~3.2 s)
    useEffect(() => {
        if (!isVisible) return;
        const timer = setTimeout(() => {
            if (onReady) onReady();
        }, 3200);
        return () => clearTimeout(timer);
    }, [isVisible, onReady]);

    // Pre-compute star positions so they are stable between renders
    const stars = Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const r = 160 + (i % 3) * 30; // deterministic radius
        return { angle, r, x: Math.cos(angle) * r, y: Math.sin(angle) * r };
    });

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    className="fixed inset-0 z-40 flex flex-col items-center justify-center pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                >
                    {/* Dark vignette */}
                    <motion.div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    />

                    {/* Gold radial burst */}
                    <motion.div
                        className="absolute inset-0"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: [0, 0.6, 0], scale: [0.5, 2, 2.5] }}
                        transition={{ duration: 2, ease: 'easeOut' }}
                        style={{
                            background:
                                'radial-gradient(circle at 50% 50%, rgba(255,215,0,0.5) 0%, rgba(255,140,0,0.25) 40%, transparent 70%)',
                        }}
                    />

                    {/* Rotating ring 1 */}
                    <motion.div
                        className="absolute w-80 h-80 rounded-full border-4 border-yellow-400/40"
                        animate={{ rotate: 360, scale: [1, 1.3, 1] }}
                        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    />

                    {/* Rotating ring 2 */}
                    <motion.div
                        className="absolute w-56 h-56 rounded-full border-2 border-orange-400/50"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    />

                    {/* Star burst */}
                    {stars.map((star, i) => (
                        <motion.div
                            key={i}
                            className="absolute text-2xl"
                            initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                            animate={{
                                opacity: [0, 1, 0],
                                x: star.x,
                                y: star.y,
                                scale: [0, 1.5, 0],
                                rotate: 360,
                            }}
                            transition={{ duration: 1.5, delay: i * 0.06, ease: 'easeOut' }}
                        >
                            {'\u2B50'}
                        </motion.div>
                    ))}

                    {/* Center content */}
                    <div className="relative z-10 text-center px-4">
                        <motion.div
                            className="text-8xl mb-4"
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: [0, 1.4, 1], rotate: [-180, 20, 0] }}
                            transition={{ duration: 0.8, type: 'spring', stiffness: 200 }}
                        >
                            {'\uD83C\uDF1F'}
                        </motion.div>

                        <motion.h1
                            className="text-4xl md:text-5xl font-black leading-tight"
                            style={{
                                background: 'linear-gradient(135deg, #FFD700, #FFA500, #FF6B6B, #FFD700)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text',
                            }}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            GOLDEN SPIN!
                        </motion.h1>

                        <motion.p
                            className="text-yellow-200/80 text-lg mt-2"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.9 }}
                        >
                            {goldenFirstTheme?.icon}{' '}
                            <strong>{goldenFirstTheme?.name}</strong> earned it!
                        </motion.p>

                        <motion.p
                            className="text-white/50 text-sm mt-3"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.5 }}
                        >
                            Spinning again for your second theme&hellip;
                        </motion.p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
