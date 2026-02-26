import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useGameStore from '../store/gameStore';

/**
 * GoldenSpinSelector – shown after the second spin during a Golden Spin.
 * Displays both candidate themes and lets the player choose one.
 * After choice, advances to the next player.
 */
export default function GoldenSpinSelector() {
    const {
        goldenFirstTheme,
        selectedTheme: secondTheme,
        finalizeGoldenChoice,
        advanceToNextPlayer,
        animationState,
        currentPlayerId,
    } = useGameStore();

    const isVisible = animationState === 'golden_choice';
    if (!isVisible || !goldenFirstTheme || !secondTheme) return null;

    const options = [goldenFirstTheme, secondTheme];

    const handleChoice = (theme) => {
        finalizeGoldenChoice(theme);
        // The result modal will handle the advance after the player acknowledges
    };

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                {/* Backdrop */}
                <motion.div
                    className="absolute inset-0 backdrop-blur-md"
                    style={{ background: 'rgba(30,27,75,0.55)' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                />

                {/* Warm gold radial glow */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: 'radial-gradient(circle at 50% 50%, rgba(251,191,36,0.14) 0%, transparent 65%)',
                    }}
                />

                <div className="relative z-10 w-full max-w-2xl mx-4">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-center mb-8"
                    >
                        {/* Player badge */}
                        <div className="inline-flex items-center gap-1.5 mb-3 px-3 py-1 rounded-full text-xs font-bold"
                            style={{
                                background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
                                color: '#78350f',
                                border: '1.5px solid #F59E0B80',
                            }}>
                            🌟 Golden Spin · Player {currentPlayerId}
                        </div>

                        <motion.div
                            animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="text-6xl mb-3"
                        >
                            🌟
                        </motion.div>
                        <h2
                            className="text-3xl font-black"
                            style={{
                                background: 'linear-gradient(135deg, #D97706, #F59E0B, #FDE68A, #F59E0B)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text',
                            }}
                        >
                            GOLDEN SPIN ACTIVATED!
                        </h2>
                        <p className="mt-2 text-base font-semibold" style={{ color: 'rgba(255,255,255,0.75)' }}>
                            Choose your lucky theme — both are yours to pick from!
                        </p>
                    </motion.div>

                    {/* Choice cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {options.map((theme, i) => (
                            <motion.button
                                key={theme.id}
                                initial={{ opacity: 0, x: i === 0 ? -60 : 60, rotateY: i === 0 ? -20 : 20 }}
                                animate={{ opacity: 1, x: 0, rotateY: 0 }}
                                transition={{ delay: 0.3 + i * 0.15, type: 'spring', stiffness: 150 }}
                                whileHover={{ scale: 1.05, boxShadow: `0 0 55px ${theme.color}55` }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleChoice(theme)}
                                className="relative p-6 rounded-3xl text-center overflow-hidden group"
                                style={{
                                    background: `linear-gradient(135deg, rgba(255,255,255,0.94), ${theme.color}18)`,
                                    border: `2px solid ${theme.color}60`,
                                    boxShadow: `0 4px 24px ${theme.color}25`,
                                }}
                            >
                                {/* Label */}
                                <div
                                    className="absolute top-3 left-3 text-xs font-bold px-2 py-1 rounded-lg"
                                    style={{ background: `${theme.color}25`, color: theme.color }}
                                >
                                    {i === 0 ? '1st Spin' : '2nd Spin'}
                                </div>

                                {/* Hover shimmer */}
                                <div
                                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                                    style={{ background: `radial-gradient(circle at 50% 50%, ${theme.color}18, transparent 70%)` }}
                                />

                                <div className="text-6xl mb-4">{theme.icon}</div>
                                <h3 className="text-base font-black leading-snug" style={{ color: '#1e1b4b' }}>
                                    {theme.name}
                                </h3>
                                <div
                                    className="mt-3 text-sm font-bold"
                                    style={{ color: theme.color }}
                                >
                                    Choose This →
                                </div>
                            </motion.button>
                        ))}
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
