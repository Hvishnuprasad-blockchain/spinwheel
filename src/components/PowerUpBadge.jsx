import React from 'react';
import { motion } from 'framer-motion';
import { POWER_UPS } from '../store/gameStore';

/**
 * Displays a single power-up badge card.
 * Shows special golden glow for the Golden Spin power-up.
 */
export default function PowerUpBadge({ themeIndex, themeName, powerUpId, delay = 0 }) {
    if (!powerUpId) return null;

    const power = POWER_UPS.find(p => p.id === powerUpId);
    if (!power) return null;

    const isGolden = power.id === 'golden_spin';

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay, duration: 0.4, type: 'spring', stiffness: 200 }}
            className="relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold border transition-all duration-300 cursor-default"
            style={{
                background: isGolden ? 'rgba(254,243,199,0.9)' : 'rgba(255,255,255,0.82)',
                borderColor: isGolden ? '#F59E0B80' : 'rgba(100,80,200,0.1)',
                boxShadow: isGolden
                    ? `0 0 18px ${power.color}50, 0 0 36px ${power.color}25`
                    : '0 1px 4px rgba(0,0,0,0.04)',
            }}
        >
            {/* Glow pulse for golden */}
            {isGolden && (
                <motion.div
                    className="absolute inset-0 rounded-xl"
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{ background: `radial-gradient(circle, ${power.color}40 0%, transparent 70%)` }}
                />
            )}


            {/* Icon */}
            <span className="text-xl relative z-10">{power.icon}</span>

            {/* Info */}
            <div className="relative z-10 min-w-0 flex-1">
                <div
                    className="font-bold text-xs leading-tight truncate"
                    style={{ color: power.color }}
                >
                    {power.name}
                </div>
                <div className="text-[10px] leading-tight truncate" style={{ color: 'rgba(30,27,75,0.5)' }}>
                    {themeName}
                </div>
            </div>

            {/* Shimmer for all */}
            <motion.div
                className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none"
                initial={false}
            >
                <motion.div
                    className="absolute -top-1/2 -left-full w-2/3 h-[200%]"
                    style={{
                        background: 'linear-gradient(105deg, transparent, rgba(255,255,255,0.08), transparent)',
                    }}
                    animate={{ left: ['−100%', '200%'] }}
                    transition={{ duration: 3, delay: delay + 1, repeat: Infinity, repeatDelay: 4 }}
                />
            </motion.div>
        </motion.div>
    );
}
