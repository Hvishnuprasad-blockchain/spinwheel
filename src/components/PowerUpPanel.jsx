import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ALL_THEMES, POWER_UPS } from '../store/gameStore';
import PowerUpBadge from './PowerUpBadge';

/**
 * Side panel displaying all 20 themes with their current power-up assignments.
 * Clears and re-populates on each spin.
 */
export default function PowerUpPanel({ assignedPowerUps }) {
    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-3 pt-3 pb-2">
                <h2 style={{ color: '#3730a3', fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: '#F59E0B' }}>⚡</span> Power-Ups
                </h2>
            </div>

            {/* Divider */}
            <div className="h-px mx-3 mb-2" style={{ background: 'linear-gradient(90deg, transparent, rgba(168,85,247,0.3), transparent)' }} />

            {/* Theme list — only show themes that have a power-up, grouped */}
            <div className="flex flex-col gap-1.5 px-3 overflow-y-auto flex-1 pb-3">
                <AnimatePresence>
                    {ALL_THEMES.map((theme, i) => {
                        const powerUpId = assignedPowerUps[i];
                        if (!powerUpId) return null;
                        return (
                            <PowerUpBadge
                                key={`${i}-${powerUpId}`}
                                themeIndex={i}
                                themeName={theme.name}
                                powerUpId={powerUpId}
                                delay={i * 0.05}
                            />
                        );
                    })}
                </AnimatePresence>

                {Object.keys(assignedPowerUps).length === 0 && (
                    <div className="flex flex-col items-center justify-center py-8 text-xs text-center gap-2"
                        style={{ color: 'rgba(30,27,75,0.35)' }}>
                        <span className="text-3xl">⚡</span>
                        <p>Power-ups will appear<br />after first spin</p>
                    </div>
                )}
            </div>
        </div>
    );
}
