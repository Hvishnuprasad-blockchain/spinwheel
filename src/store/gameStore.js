import { create } from 'zustand';
import { assignPowerUps } from '../utils/randomizer';

// All 20 competition themes
export const ALL_THEMES = [
    { id: 0, name: 'Traffic & Road Safety Dashboard', color: '#FF6B6B', icon: '🚦' },
    { id: 1, name: 'Online Book Store', color: '#4ECDC4', icon: '📚' },
    { id: 2, name: 'Movie Ticket Booking', color: '#F59E0B', icon: '🎬' },
    { id: 3, name: 'Blog Website', color: '#34d399', icon: '🌐' },
    { id: 4, name: 'Symposium Website', color: '#f472b6', icon: '🎤' },
    { id: 5, name: 'Smart Productivity Dashboard', color: '#38bdf8', icon: '📊' },
    { id: 6, name: 'Quiz Website', color: '#fb923c', icon: '❓' },
    { id: 7, name: 'Attractive Login Page', color: '#a78bfa', icon: '🔐' },
    { id: 8, name: 'Feedback Collector', color: '#f9a8d4', icon: '📝' },
    { id: 9, name: 'Personal Portfolio', color: '#60a5fa', icon: '💼' },
    { id: 10, name: 'Climate Awareness Dashboard', color: '#4ade80', icon: '🌍' },
    { id: 11, name: 'Modern dino game', color: '#fbbf24', icon: '🦖' },
    { id: 12, name: 'Food Delivery App', color: '#f87171', icon: '🍕' },
    { id: 13, name: 'Online Learning Platform', color: '#93c5fd', icon: '🎓' },
    { id: 14, name: 'Campus Lost and Found', color: '#6ee7b7', icon: '🔍' },
    { id: 15, name: 'Online Voting System', color: '#fca5a5', icon: '🗳️' },
    { id: 16, name: 'Online Streaming Platform', color: '#c084fc', icon: '📺' },
    { id: 17, name: 'Billing Software with GST', color: '#94a3b8', icon: '🧾' },
    { id: 18, name: 'Smartphone Hub – Comparison', color: '#2dd4bf', icon: '📱' },
    { id: 19, name: 'Show Your Creativity', color: '#fb923c', icon: '✨' },
];

export const POWER_UPS = [
    { id: 'star_boost', name: '+5 Star Boost', icon: '⭐', color: '#F59E0B', description: 'Gain 5 stars instantly!' },
    { id: 'penalty', name: '–5 Opponent Penalty', icon: '💀', color: '#ef4444', description: 'Opponent loses 5 stars!' },
    { id: 'theme_swap', name: 'Theme Swap', icon: '🔄', color: '#06b6d4', description: 'Swap themes with opponent!' },
    { id: 'mentorship', name: '+2 Min Mentorship', icon: '🧑‍🏫', color: '#8b5cf6', description: '+2 minutes of mentorship!' },
    { id: 'golden_spin', name: 'Golden Spin', icon: '🌟', color: '#F59E0B', description: 'Spin again & choose best theme!', isGolden: true },
];

const useGameStore = create((set, get) => ({
    // --- State ---
    themes: ALL_THEMES,
    assignedPowerUps: {},       // { themeIndex: powerUpId }
    selectedTheme: null,
    goldenSpinActive: false,
    goldenFirstTheme: null,
    spinHistory: [],
    isSpinning: false,
    animationState: 'idle',     // 'idle' | 'spinning' | 'result' | 'golden' | 'golden_choice'
    targetThemeIndex: null,
    showConfetti: false,

    // ONE-SPIN LOGIC
    // currentPlayerId – a simple counter representing "whose turn is it"
    currentPlayerId: 1,
    // spunPlayers – Set of playerIds that have already used their spin
    spunPlayers: new Set(),
    // goldenWinnerIds – Set of playerIds who won a Golden Spin (get an extra turn)
    goldenWinnerIds: new Set(),
    // hasCurrentPlayerSpun – derived convenience
    hasCurrentPlayerSpun: false,
    // isGoldenExtraSpin – true when the current player is using their golden bonus spin
    isGoldenExtraSpin: false,

    // --- Actions ---
    initializePowerUps: () => {
        const assigned = assignPowerUps(ALL_THEMES, POWER_UPS);
        set({ assignedPowerUps: assigned });
    },

    /** Try to spin. Returns false if the current player is not allowed. */
    canSpin: () => {
        const { currentPlayerId, spunPlayers, goldenWinnerIds, isGoldenExtraSpin } = get();
        if (isGoldenExtraSpin) return true;                     // mid-golden-spin
        if (goldenWinnerIds.has(currentPlayerId)) return true;  // golden winner extra turn
        return !spunPlayers.has(currentPlayerId);               // normal first spin
    },

    startSpin: (targetIndex) => {
        set({
            isSpinning: true,
            animationState: 'spinning',
            selectedTheme: null,
            goldenSpinActive: false,
            goldenFirstTheme: null,
            targetThemeIndex: targetIndex,
            showConfetti: false,
        });
    },

    completeSpin: (themeIndex) => {
        const {
            assignedPowerUps,
            goldenSpinActive,
            goldenFirstTheme,
            spinHistory,
            themes,
            currentPlayerId,
            spunPlayers,
            goldenWinnerIds,
        } = get();

        const theme = themes[themeIndex];
        const power = assignedPowerUps[themeIndex];

        if (power === 'golden_spin' && !goldenSpinActive) {
            // ── Golden Spin triggered ──────────────────────────────
            // Mark player as having spun AND as a golden winner
            const newSpun = new Set(spunPlayers);
            newSpun.add(currentPlayerId);
            const newGolden = new Set(goldenWinnerIds);
            newGolden.add(currentPlayerId);

            set({
                goldenSpinActive: true,
                goldenFirstTheme: theme,
                animationState: 'golden',
                isSpinning: false,
                selectedTheme: theme,
                showConfetti: true,
                spunPlayers: newSpun,
                goldenWinnerIds: newGolden,
                isGoldenExtraSpin: true,          // next spin is the bonus golden spin
                hasCurrentPlayerSpun: true,
            });
            const newAssigned = assignPowerUps(themes, POWER_UPS);
            set({ assignedPowerUps: newAssigned });

        } else if (goldenSpinActive && goldenFirstTheme) {
            // ── Second spin of Golden Spin — offer choice ──────────
            set({
                animationState: 'golden_choice',
                isSpinning: false,
                selectedTheme: theme,
                showConfetti: true,
                isGoldenExtraSpin: false,
                goldenWinnerIds: (() => {
                    const s = new Set(goldenWinnerIds);
                    s.delete(currentPlayerId);        // used up extra spin
                    return s;
                })(),
            });

        } else {
            // ── Normal spin completion ─────────────────────────────
            const newSpun = new Set(spunPlayers);
            newSpun.add(currentPlayerId);

            const entry = {
                id: Date.now(),
                theme: theme,
                powerUp: power || null,
                isGolden: false,
                playerId: currentPlayerId,
                timestamp: new Date().toLocaleTimeString(),
            };

            set({
                animationState: 'result',
                isSpinning: false,
                selectedTheme: theme,
                showConfetti: false,
                spunPlayers: newSpun,
                hasCurrentPlayerSpun: true,
                spinHistory: [entry, ...spinHistory],
            });
        }
    },

    finalizeGoldenChoice: (chosenTheme) => {
        const { spinHistory, currentPlayerId } = get();
        const entry = {
            id: Date.now(),
            theme: chosenTheme,
            powerUp: 'golden_spin',
            isGolden: true,
            playerId: currentPlayerId,
            timestamp: new Date().toLocaleTimeString(),
        };
        set({
            spinHistory: [entry, ...spinHistory],
            animationState: 'result',
            selectedTheme: chosenTheme,
            goldenSpinActive: false,
            goldenFirstTheme: null,
            showConfetti: true,
        });
    },


    /** Move to the next player (or same player for golden extra spin). */
    advanceToNextPlayer: () => {
        const { currentPlayerId, spunPlayers, goldenWinnerIds } = get();
        const nextId = currentPlayerId + 1;
        set({
            currentPlayerId: nextId,
            hasCurrentPlayerSpun: spunPlayers.has(nextId) && !goldenWinnerIds.has(nextId),
            selectedTheme: null,
            goldenSpinActive: false,
            goldenFirstTheme: null,
            animationState: 'idle',
            isSpinning: false,
            targetThemeIndex: null,
            showConfetti: false,
            isGoldenExtraSpin: false,
        });
        // Re-randomize power-ups for freshness
        const assigned = assignPowerUps(ALL_THEMES, POWER_UPS);
        set({ assignedPowerUps: assigned });
    },

    resetForNextSpin: () => {
        const assigned = assignPowerUps(ALL_THEMES, POWER_UPS);
        set({
            selectedTheme: null,
            goldenSpinActive: false,
            goldenFirstTheme: null,
            animationState: 'idle',
            isSpinning: false,
            targetThemeIndex: null,
            assignedPowerUps: assigned,
            showConfetti: false,
            isGoldenExtraSpin: false,
        });
    },

    dismissResult: () => {
        set({ animationState: 'idle', showConfetti: false });
    },
}));

export default useGameStore;
