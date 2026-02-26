/**
 * Spin physics utilities using easing functions.
 * Simulates realistic acceleration and deceleration of a physical wheel.
 */

/**
 * Cubic ease-in-out: slow start, fast middle, slow end
 */
export function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Custom spin easing: fast acceleration then very long slow deceleration
 * Feels like a real weighted wheel
 */
export function spinEasing(t) {
    if (t < 0.3) {
        // Acceleration phase
        return (t / 0.3) * (t / 0.3) * 0.4;
    } else {
        // Deceleration phase (longer, more natural)
        const p = (t - 0.3) / 0.7;
        return 0.4 + 0.6 * (1 - Math.pow(1 - p, 3));
    }
}

/**
 * Calculate intermediate angle at time t (0–1)
 */
export function interpolateAngle(startAngle, endAngle, t) {
    const eased = spinEasing(t);
    return startAngle + (endAngle - startAngle) * eased;
}

/**
 * Default spin duration in milliseconds
 */
export const SPIN_DURATION_MS = 6000;
export const GOLDEN_SPIN_DURATION_MS = 7500; // longer for golden spin
