/**
 * Fisher-Yates shuffle algorithm - O(n) time complexity
 * Returns a new shuffled array without mutating the original
 */
export function fisherYatesShuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/**
 * Assigns each of the 5 power-ups to a unique, randomly selected theme slot.
 * Every call produces a fresh, independent assignment.
 * @param {Array} themes    - Array of all theme objects
 * @param {Array} powerUps  - Array of power-up objects
 * @returns {Object}        - { themeIndex: powerUpId, ... }
 */
export function assignPowerUps(themes, powerUps) {
    // Shuffle theme indices
    const shuffledIndices = fisherYatesShuffle(themes.map((_, i) => i));

    // Take only first N slots where N = number of power-ups (5)
    const selectedSlots = shuffledIndices.slice(0, powerUps.length);

    // Shuffle power-ups order too for extra randomness
    const shuffledPowerUps = fisherYatesShuffle([...powerUps]);

    // Build assignment map
    const assignment = {};
    selectedSlots.forEach((themeIndex, i) => {
        assignment[themeIndex] = shuffledPowerUps[i].id;
    });

    return assignment;
}

/**
 * Picks a random target theme index for the wheel to land on.
 * Weighted slightly toward edges to feel more dramatic.
 */
export function pickRandomTarget(totalThemes) {
    return Math.floor(Math.random() * totalThemes);
}

/**
 * Calculate the final rotation angle so the wheel lands on targetIndex.
 * Adds multiple full rotations for drama.
 */
export function calcFinalAngle(targetIndex, totalThemes, currentAngle = 0) {
    const segmentAngle = 360 / totalThemes;
    // Land at the center of the segment. 
    // +90 because the pointer is now at the top (12 o'clock)
    const targetAngle = (360 - (targetIndex * segmentAngle + segmentAngle / 2)) + 90;
    // Add 5-8 full rotations for drama
    const extraRotations = (5 + Math.floor(Math.random() * 4)) * 360;
    // Normalize current angle
    const normalizedCurrent = ((currentAngle % 360) + 360) % 360;
    let delta = (targetAngle - normalizedCurrent + 360) % 360;
    if (delta < 180) delta += 360; // ensure significant rotation
    return currentAngle + extraRotations + delta;
}
