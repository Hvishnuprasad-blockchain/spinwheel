import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { POWER_UPS, ALL_THEMES } from '../store/gameStore';

/**
 * Spin history sidebar panel.
 * Shows last N spins with theme + power-up info.
 */
export default function SpinHistory({ history }) {
    if (!history || history.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-sm gap-2 p-4" style={{ color: 'rgba(30,27,75,0.35)' }}>
                <span className="text-4xl">🎡</span>
                <p>Spin the wheel to begin!</p>
                <p className="text-xs text-center">Spin history will appear here</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2 p-3 overflow-y-auto max-h-full">
            <div className="text-xs font-bold uppercase tracking-widest mb-1 px-1" style={{ color: 'rgba(30,27,75,0.45)' }}>
                Spin History ({history.length})
            </div>

            <AnimatePresence initial={false}>
                {history.map((entry, i) => {
                    const power = entry.powerUp ? POWER_UPS.find(p => p.id === entry.powerUp) : null;

                    return (
                        <motion.div
                            key={entry.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="relative p-4 rounded-2xl border"
                            style={{
                                background: 'white',
                                borderColor: entry.isGolden ? '#f59e0b40' : 'var(--border-light)',
                                boxShadow: 'var(--shadow-sm)',
                            }}
                        >
                            {/* Player & Golden badges */}
                            <div className="flex items-center justify-between mb-3">
                                {entry.playerId && (
                                    <div className="px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider" style={{ background: '#f1f5f9', color: '#475569' }}>
                                        Player {entry.playerId}
                                    </div>
                                )}
                                {entry.isGolden && (
                                    <div className="text-[10px] font-black px-2 py-0.5 rounded-lg" style={{ background: '#fef3c7', color: '#b45309' }}>
                                        🌟 GOLDEN
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="text-3xl flex-shrink-0">{entry.theme.icon}</div>
                                <div className="min-w-0 flex-1">
                                    <div className="text-sm font-bold truncate leading-tight" style={{ color: 'var(--text-main)' }}>
                                        {entry.theme.name}
                                    </div>
                                    {power && (
                                        <div className="text-[11px] font-bold mt-1 flex items-center gap-1" style={{ color: power.color }}>
                                            <span>{power.icon}</span>
                                            <span className="uppercase tracking-wider">{power.name}</span>
                                        </div>
                                    )}
                                    <div className="text-[10px] font-medium mt-1" style={{ color: 'var(--text-dim)' }}>
                                        {entry.timestamp}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}
