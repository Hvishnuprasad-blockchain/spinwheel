import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { POWER_UPS } from '../store/gameStore';
import useGameStore from '../store/gameStore';

/**
 * Modal displayed after a spin completes.
 * Shows the selected theme and its power-up.
 * Normal players get "Got It!" – only Golden spin winners see the choice screen.
 */
export default function ResultModal({ theme, powerUpId, onClose, currentPlayerId }) {
    const power = powerUpId ? POWER_UPS.find(p => p.id === powerUpId) : null;

    const handleClose = () => {
        onClose();
    };

    const isGoldenPower = powerUpId === 'golden_spin';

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
                    className="absolute inset-0 backdrop-blur-sm"
                    style={{ background: 'rgba(30, 27, 75, 0.45)' }}
                    onClick={handleClose}
                />

                {/* Card */}
                <motion.div
                    className="relative z-10 w-full max-w-sm mx-4"
                    initial={{ scale: 0.9, opacity: 0, y: 30 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                >
                    <div
                        className="bg-white rounded-[32px] p-8 text-center shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-[#f1f5f9]"
                    >
                        {/* Player ID Badge */}
                        <div className="flex justify-center mb-6">
                            <div className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.1em] bg-slate-100 text-slate-500 border border-slate-200">
                                Player {currentPlayerId}
                            </div>
                        </div>

                        {/* Large Theme Icon */}
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', damping: 15 }}
                            className="text-8xl mb-6 select-none"
                        >
                            {theme?.icon}
                        </motion.div>

                        <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 mb-1">
                            Theme Selected
                        </h2>
                        <h1 className="text-2xl font-black text-slate-900 mb-6 leading-tight">
                            {theme?.name}
                        </h1>

                        <div className="h-px w-full bg-slate-100 mb-6" />

                        {/* Power-up badge if exists */}
                        {power && (
                            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-8 text-left">
                                <span className="text-3xl invert-0">{power.icon}</span>
                                <div>
                                    <div className="text-[11px] font-black uppercase tracking-wider mb-0.5" style={{ color: power.color }}>
                                        {power.name}
                                    </div>
                                    <div className="text-[11px] font-medium text-slate-500 leading-snug">
                                        {power.description}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* notices */}
                        {isGoldenPower ? (
                            <div className="mb-8 p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-[11px] font-bold">
                                🌟 Golden Spin! A second spin is waiting for you.
                            </div>
                        ) : (
                            <div className="mb-8 text-[11px] font-bold text-slate-400 flex items-center justify-center gap-2">
                                <span>🔒</span> Final Theme — One spin per player
                            </div>
                        )}

                        <motion.button
                            whileHover={{ scale: 1.02, translateY: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleClose}
                            className="w-full py-4 rounded-2xl font-black text-white text-sm uppercase tracking-widest shadow-lg"
                            style={{
                                background: `linear-gradient(135deg, ${theme?.color || '#6366f1'}, ${theme?.color}cc)`,
                                boxShadow: `0 10px 25px ${theme?.color}40`,
                            }}
                        >
                            {isGoldenPower ? 'Use Golden Spin!' : 'Got it, next player'}
                        </motion.button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
