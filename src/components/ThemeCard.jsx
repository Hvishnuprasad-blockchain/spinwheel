import React from 'react';
import { motion } from 'framer-motion';
import { POWER_UPS } from '../store/gameStore';

/**
 * A single theme card showing theme info and optionally a power-up.
 */
export default function ThemeCard({ theme, powerUpId, index, compact = false }) {
    const power = powerUpId ? POWER_UPS.find(p => p.id === powerUpId) : null;
    const isGolden = powerUpId === 'golden_spin';

    if (compact) {
        return (
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className="flex items-center gap-3 px-3 py-2 rounded-xl border transition-all"
                style={{
                    background: `${theme.color}12`,
                    borderColor: `${theme.color}30`,
                }}
            >
                <span className="text-xl flex-shrink-0">{theme.icon}</span>
                <div className="min-w-0 flex-1">
                    <div className="text-white text-xs font-semibold truncate">{theme.name}</div>
                    {power && (
                        <div className="text-[10px] font-medium" style={{ color: power.color }}>
                            {power.icon} {power.name}
                        </div>
                    )}
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, type: 'spring' }}
            whileHover={{ scale: 1.02 }}
            className={`relative p-4 rounded-2xl border backdrop-blur-sm overflow-hidden transition-all
        ${isGolden ? 'shadow-lg' : ''}`}
            style={{
                background: `linear-gradient(135deg, ${theme.color}18, rgba(5,5,20,0.8))`,
                borderColor: isGolden ? '#FFD70080' : `${theme.color}40`,
                boxShadow: isGolden ? '0 0 20px #FFD70040' : undefined,
            }}
        >
            {/* Golden shimmer */}
            {isGolden && (
                <motion.div
                    className="absolute inset-0 pointer-events-none"
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{ background: 'linear-gradient(135deg, rgba(255,215,0,0.1), transparent, rgba(255,215,0,0.1))' }}
                />
            )}

            <div className="flex items-start gap-3">
                <span className="text-3xl flex-shrink-0">{theme.icon}</span>
                <div className="min-w-0 flex-1">
                    <h3 className="text-white font-bold text-sm leading-tight">{theme.name}</h3>
                    {power && (
                        <div
                            className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold"
                            style={{
                                background: `${power.color}25`,
                                color: power.color,
                                border: `1px solid ${power.color}50`,
                            }}
                        >
                            <span>{power.icon}</span>
                            <span>{power.name}</span>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
