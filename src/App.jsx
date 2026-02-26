import React, { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useWindowSize } from './hooks/useWindowSize';

import SpinWheel3D from './components/SpinWheel3D';
import BackgroundParticles from './components/BackgroundParticles';
import PowerUpPanel from './components/PowerUpPanel';
import SpinHistory from './components/SpinHistory';
import ResultModal from './components/ResultModal';
import GoldenSpinSelector from './components/GoldenSpinSelector';
import GoldenSpinOverlay from './components/GoldenSpinOverlay';

import useGameStore, { ALL_THEMES, POWER_UPS } from './store/gameStore';
import { pickRandomTarget, calcFinalAngle } from './utils/randomizer';
import {
  SPIN_DURATION_MS,
  GOLDEN_SPIN_DURATION_MS,
  interpolateAngle,
} from './utils/spinPhysics';

export default function App() {
  // ─── Store ──────────────────────────────────────────────────────────────
  const {
    assignedPowerUps,
    selectedTheme,
    goldenSpinActive,
    goldenFirstTheme,
    spinHistory,
    isSpinning,
    animationState,
    showConfetti,
    currentPlayerId,
    hasCurrentPlayerSpun,
    isGoldenExtraSpin,
    goldenWinnerIds,
    spunPlayers,
    initializePowerUps,
    startSpin,
    completeSpin,
    resetForNextSpin,
    dismissResult,
    finalizeNormalSpin,
    advanceToNextPlayer,
    canSpin,
  } = useGameStore();

  // ─── Local animation state ───────────────────────────────────────────────
  const [wheelAngle, setWheelAngle] = useState(0);
  const angleRef = useRef(0);
  const animFrameRef = useRef(null);
  const startTimeRef = useRef(null);
  const startAngleRef = useRef(0);
  const [activeTab, setActiveTab] = useState('powerups');
  const { width, height } = useWindowSize();

  // ─── Init ────────────────────────────────────────────────────────────────
  useEffect(() => {
    initializePowerUps();
  }, [initializePowerUps]);

  // ─── Spin runner ─────────────────────────────────────────────────────────
  const runSpin = useCallback((isGolden = false) => {
    const targetIndex = pickRandomTarget(ALL_THEMES.length);
    const duration = isGolden ? GOLDEN_SPIN_DURATION_MS : SPIN_DURATION_MS;
    const finalAngle = calcFinalAngle(targetIndex, ALL_THEMES.length, angleRef.current);

    startAngleRef.current = angleRef.current;
    startTimeRef.current = null;

    startSpin(targetIndex);

    const animate = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const t = Math.min(elapsed / duration, 1);

      const current = interpolateAngle(startAngleRef.current, finalAngle, t);
      angleRef.current = current;
      setWheelAngle(current);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        completeSpin(targetIndex);
      }
    };

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(animate);
  }, [startSpin, completeSpin]);

  const handleSpinClick = () => {
    if (isSpinning) return;
    if (!canSpin()) return;
    runSpin(false);
  };

  // Golden overlay finished → trigger second spin
  const handleGoldenReady = useCallback(() => {
    runSpin(true);
  }, [runSpin]);

  // When result is dismissed → finalize and advance to next player
  const handleClose = () => {
    advanceToNextPlayer();
  };

  // Cleanup
  useEffect(() => () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
  }, []);

  // ─── Derived ─────────────────────────────────────────────────────────────
  const isGolden = goldenSpinActive || animationState === 'golden';
  const showResult = animationState === 'result';

  // Determine if current player is allowed to spin
  const playerCanSpin = canSpin();
  const isGoldenWinner =
    goldenWinnerIds instanceof Set && goldenWinnerIds.has(currentPlayerId);

  const getSpinLabel = () => {
    if (isSpinning) return '🌀 Spinning...';
    if (isGolden && !isSpinning) return '🌟 Golden Spin!';
    if (!playerCanSpin) return '🔒 Already Spun';
    return '🎡  SPIN!';
  };

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="app-root">
      {/* Animated particle background */}
      <BackgroundParticles isGolden={isGolden} />

      {/* Ambient blobs */}
      <div className="ambient-blob blob-purple" />
      <div className="ambient-blob blob-cyan" />
      <div className="ambient-blob blob-pink" style={{ top: '60%', right: '10%', background: 'rgba(244,114,182,0.15)' }} />
      <div className="ambient-blob blob-blue" style={{ bottom: '5%', left: '15%', background: 'rgba(56,189,248,0.15)' }} />
      {isGolden && <div className="ambient-blob blob-gold" />}

      {/* Confetti */}
      {showConfetti && (
        <Confetti
          width={width}
          height={height}
          numberOfPieces={isGolden ? 400 : 200}
          colors={isGolden
            ? ['#F59E0B', '#FDE68A', '#FCD34D', '#FBBF24', '#FEF3C7']
            : ['#7B2FBE', '#06b6d4', '#f472b6', '#F59E0B', '#4ade80']}
          recycle={false}
          gravity={0.25}
          tweenDuration={8000}
          style={{ zIndex: 9999, position: 'fixed', pointerEvents: 'none' }}
        />
      )}

      {/* ─── Three-column layout ─────────────────────────────────────── */}
      <div className="layout" style={{ gridTemplateColumns: '300px 1fr 340px' }}>

        {/* ═══ LEFT PANEL ═══════════════════════════════════════════ */}
        <aside className="panel side-panel left-panel">
          <div className="tab-bar">
            <button
              className={`tab-btn ${activeTab === 'powerups' ? 'tab-active' : ''}`}
              onClick={() => setActiveTab('powerups')}
            >
              ⚡ Power-Ups
            </button>
            <button
              className={`tab-btn ${activeTab === 'history' ? 'tab-active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              📜 History
            </button>
          </div>
          <div className="tab-content">
            {activeTab === 'powerups'
              ? <PowerUpPanel assignedPowerUps={assignedPowerUps} />
              : <SpinHistory history={spinHistory} />
            }
          </div>
        </aside>

        {/* ═══ CENTER — WHEEL ════════════════════════════════════════ */}
        <main className="center-area">
          {/* Header */}
          <motion.div
            className="header"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <h1 className="main-title" style={{ fontSize: '56px' }}>
              <span className="title-spin">SUPER</span>
              <span className="title-wheel"> SPIN</span>
            </h1>
            <p className="subtitle" style={{ fontSize: '13px', letterSpacing: '2px' }}>
              20 PRO THEMES &nbsp;·&nbsp; POWER-UPS &nbsp;·&nbsp; PLAYER DUELS
            </p>

            {/* Player indicator */}
            <motion.div
              key={currentPlayerId}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center justify-center gap-2 mt-2"
            >
              <span
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold shadow-sm"
                style={{
                  background: isGoldenWinner
                    ? 'linear-gradient(135deg, #FDE68A, #F59E0B)'
                    : 'linear-gradient(135deg, #ede9fe, #dbeafe)',
                  color: isGoldenWinner ? '#78350f' : '#3730a3',
                  border: `1.5px solid ${isGoldenWinner ? '#F59E0B' : '#a5b4fc'}`,
                }}
              >
                {isGoldenWinner ? '🌟' : '👤'} Player {currentPlayerId}
                {isGoldenWinner && <span className="text-xs font-semibold"> · Golden Extra Spin!</span>}
              </span>
            </motion.div>
          </motion.div>

          {/* Wheel */}
          <div className="wheel-wrapper">
            <motion.div
              className="wheel-glow-ring"
              animate={{
                boxShadow: isGolden
                  ? [
                    '0 0 40px #F59E0B60, 0 0 90px #F59E0B30',
                    '0 0 80px #F59E0BA0, 0 0 160px #F59E0B60',
                    '0 0 40px #F59E0B60, 0 0 90px #F59E0B30',
                  ]
                  : [
                    '0 0 28px #7B2FBE30, 0 0 60px #7B2FBE18',
                    '0 0 50px #06b6d450, 0 0 100px #06b6d428',
                    '0 0 28px #7B2FBE30, 0 0 60px #7B2FBE18',
                  ],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <SpinWheel3D
              rotationAngle={wheelAngle}
              assignedPowerUps={assignedPowerUps}
              isGolden={isGolden}
            />
          </div>

          {/* Spin button + status */}
          <div className="spin-btn-area">
            <motion.button
              id="spin-button"
              className={`spin-btn
                ${isSpinning ? 'spin-btn-disabled' : ''}
                ${isGolden && !isSpinning ? 'spin-btn-golden' : ''}
                ${!playerCanSpin && !isSpinning && !isGolden ? 'spin-btn-used' : ''}
              `}
              onClick={handleSpinClick}
              disabled={isSpinning || (!playerCanSpin && !isGolden)}
              whileHover={(!isSpinning && playerCanSpin) ? { scale: 1.07 } : {}}
              whileTap={(!isSpinning && playerCanSpin) ? { scale: 0.93 } : {}}
              animate={isGolden && !isSpinning
                ? { boxShadow: ['0 0 20px #F59E0B70', '0 0 55px #F59E0BC0', '0 0 20px #F59E0B70'] }
                : {}
              }
              transition={isGolden ? { duration: 1.5, repeat: Infinity } : {}}
            >
              {isSpinning
                ? <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block">🌀</motion.span>
                : getSpinLabel()
              }
            </motion.button>

            {/* Status badges */}
            <AnimatePresence mode="wait">
              {!playerCanSpin && !isGolden && !isSpinning && (
                <motion.div
                  key="used"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="one-spin-badge"
                >
                  🔒 This player already used their spin
                </motion.div>
              )}
              {isGoldenWinner && !isSpinning && !isGolden && (
                <motion.div
                  key="golden-ready"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="golden-spin-badge"
                >
                  🌟 Golden winner — spin again to choose!
                </motion.div>
              )}
            </AnimatePresence>

            {spinHistory.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="spin-count">
                {spinHistory.length} spin{spinHistory.length !== 1 ? 's' : ''} completed
              </motion.div>
            )}
          </div>

        </main>

        {/* ═══ RIGHT PANEL — ALL THEMES ══════════════════════════════ */}
        <aside className="panel side-panel right-panel">
          <div className="px-3 pt-4 pb-2">
            <h2 style={{ color: '#3730a3', fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: '#06b6d4' }}>🎯</span> Theme Legend
            </h2>
            <p style={{ color: 'rgba(30,27,75,0.45)', fontSize: 10, marginTop: 2, fontWeight: 600 }}>Numbers match the wheel segments</p>
          </div>
          <div className="h-px mx-3 mb-2" style={{ background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.25), transparent)' }} />

          <div className="flex flex-col gap-1 px-3 overflow-y-auto flex-1 pb-4 scrollbar-thin">
            {ALL_THEMES.map((theme, i) => {
              const power = assignedPowerUps[i] ? POWER_UPS.find(p => p.id === assignedPowerUps[i]) : null;
              const isSelected = selectedTheme?.id === theme.id;
              const segmentNumber = i + 1;

              return (
                <motion.div
                  key={theme.id}
                  layout
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl border transition-all duration-300`}
                  style={{
                    background: isSelected
                      ? `linear-gradient(135deg, ${theme.color}25, rgba(255,255,255,0.95))`
                      : `rgba(255,255,255,${isSelected ? 0.95 : 0.6})`,
                    borderColor: isSelected ? `${theme.color}80` : 'rgba(30,27,75,0.06)',
                    boxShadow: isSelected ? `0 4px 15px ${theme.color}30` : '0 1px 2px rgba(0,0,0,0.02)',
                  }}
                >
                  {/* Segment Number Badge */}
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-black flex-shrink-0 shadow-sm"
                    style={{
                      backgroundColor: theme.color,
                      color: '#fff',
                      boxShadow: `0 2px 6px ${theme.color}40`
                    }}
                  >
                    {segmentNumber}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div style={{ color: '#1e1b4b', fontWeight: 700, fontSize: 11.5 }} className="truncate leading-tight">
                      {theme.name}
                    </div>
                    {power && (
                      <div className="mt-0.5 text-[9px] font-bold flex items-center gap-1" style={{ color: power.color }}>
                        <span>{power.icon}</span>
                        <span className="uppercase tracking-wider">{power.name}</span>
                      </div>
                    )}
                  </div>

                  <span className="text-lg flex-shrink-0 opacity-80">{theme.icon}</span>

                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: theme.color }}
                    />
                  )}
                </motion.div>
              );
            })}
          </div>
        </aside>
      </div>

      {/* ─── Overlays ──────────────────────────────────────────────── */}
      <GoldenSpinOverlay onReady={handleGoldenReady} />
      <GoldenSpinSelector />
      {showResult && selectedTheme && (
        <ResultModal
          theme={selectedTheme}
          powerUpId={assignedPowerUps[selectedTheme.id]}
          onClose={handleClose}
          currentPlayerId={currentPlayerId}
        />
      )}
    </div>
  );
}
