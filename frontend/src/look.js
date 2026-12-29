export const DEFAULT = { top: '#c06b35', bottom: '#33415c', skin: '#e0ac86', band: '' }
export const look = { ...DEFAULT, bulk: 1 }
export const bulkFor = score => 1 + Math.min(score, 1000) / 1000 * .7 // fuller muscles up to 1000 points
