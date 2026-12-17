// Twelve hand-tuned village scenes. Every scene carries ten designed
// differences; difficulty chooses how many of them are in play.
export const MODES = [
  { id: 'story', name: 'Story Trail', desc: '12 scenes in order, earn stars' },
  { id: 'rush', name: 'Timed Rush', desc: '90 seconds, chain combos' },
  { id: 'zen', name: 'Zen Garden', desc: 'No timer, gentle hints' },
  { id: 'marathon', name: 'Marathon', desc: 'All 96 differences, one run' },
];
export const DIFFICULTIES = [
  { id: 'relaxed', name: 'Relaxed', count: 5, seconds: 240, radius: 34, hints: 5 },
  { id: 'classic', name: 'Classic', count: 8, seconds: 180, radius: 30, hints: 3 },
  { id: 'expert', name: 'Expert', count: 10, seconds: 150, radius: 25, hints: 2 },
];
// kind steers the mid-ground props; palettes keep each scene readable.
export const SCENES = [
  { name: 'Dawn over the Rice Fields', kind: 'rice', sky: ['#2b1b5e', '#ff9e64', '#ffd98a'], hill: '#4a7c59', ground: '#7fb069', accent: '#ffb703', roof: '#b23a48', water: '#8ecae6' },
  { name: 'Harbor at First Light', kind: 'harbor', sky: ['#12355b', '#5e8b7e', '#f4d58d'], hill: '#2a6f77', ground: '#c9a86a', accent: '#ef476f', roof: '#26547c', water: '#219ebc' },
  { name: 'Morning Market Row', kind: 'market', sky: ['#3a2e6b', '#e07a5f', '#f2cc8f'], hill: '#6d597a', ground: '#d9a05b', accent: '#06d6a0', roof: '#9d4edd', water: '#90e0ef' },
  { name: 'Kite Hill Picnic', kind: 'hill', sky: ['#274690', '#7fb3d5', '#fdf0d5'], hill: '#588157', ground: '#a7c957', accent: '#f15bb5', roof: '#bc4749', water: '#a2d2ff' },
  { name: 'Old Town Bakery Street', kind: 'street', sky: ['#432818', '#bb9457', '#ffe6a7'], hill: '#7f5539', ground: '#b08968', accent: '#e63946', roof: '#6f1d1b', water: '#caf0f8' },
  { name: 'Lantern Festival Eve', kind: 'festival', sky: ['#10002b', '#5a189a', '#ff8500'], hill: '#3c096c', ground: '#5a3d7a', accent: '#ffd60a', roof: '#9d0208', water: '#48cae4' },
  { name: 'Train Through the Valley', kind: 'train', sky: ['#1d3557', '#a8dadc', '#f1fa8c'], hill: '#457b9d', ground: '#74a57f', accent: '#e63946', roof: '#1d3557', water: '#90e0ef' },
  { name: 'Garden of the Cat Keeper', kind: 'garden', sky: ['#355070', '#b56576', '#eaac8b'], hill: '#606c38', ground: '#90a955', accent: '#ff70a6', roof: '#7f4f24', water: '#bde0fe' },
  { name: 'Beach Umbrellas at Noon', kind: 'beach', sky: ['#0077b6', '#48cae4', '#caf0f8'], hill: '#0096c7', ground: '#f4e1a6', accent: '#ff595e', roof: '#1982c4', water: '#00b4d8' },
  { name: 'Forest Shrine Path', kind: 'forest', sky: ['#1b4332', '#40916c', '#d8f3dc'], hill: '#2d6a4f', ground: '#52796f', accent: '#ffb703', roof: '#9d0208', water: '#95d5b2' },
  { name: 'Lake House and Fireflies', kind: 'lake', sky: ['#0b132b', '#3a506b', '#f4d58d'], hill: '#1c2541', ground: '#386641', accent: '#ffe66d', roof: '#6a040f', water: '#4361ee' },
  { name: 'Sunset Rooftop Fair', kind: 'rooftop', sky: ['#370617', '#d00000', '#ffba08'], hill: '#6a040f', ground: '#9d6b53', accent: '#00f5d4', roof: '#370617', water: '#f15bb5' },
];
// Difference anchors in panel space (600 x 470). Labels feed the found-log.
export const DIFFS = [
  { id: 'sun', x: 512, y: 62, label: 'sun changed colour' },
  { id: 'bird', x: 150, y: 74, label: 'a bird vanished' },
  { id: 'cloud', x: 330, y: 58, label: 'cloud lost its puff' },
  { id: 'roof', x: 300, y: 196, label: 'middle roof repainted' },
  { id: 'window', x: 112, y: 252, label: 'window light went out' },
  { id: 'door', x: 486, y: 292, label: 'door changed colour' },
  { id: 'fruit', x: 66, y: 210, label: 'tree fruit ripened' },
  { id: 'lamp', x: 548, y: 238, label: 'lamp switched off' },
  { id: 'cat', x: 205, y: 402, label: 'cat changed colour' },
  { id: 'flowers', x: 420, y: 424, label: 'flower patch changed' },
  { id: 'sign', x: 300, y: 262, label: 'shop sign symbol' },
  { id: 'kite', x: 430, y: 96, label: 'kite changed colour' },
  { id: 'hat', x: 352, y: 356, label: 'hat changed colour' },
  { id: 'basket', x: 118, y: 418, label: 'basket contents' },
  { id: 'bunting', x: 240, y: 150, label: 'bunting flag missing' },
  { id: 'boat', x: 520, y: 392, label: 'little boat moved' },
];
export function diffsForScene(sceneIndex, count) {
  // Deterministic rotation so scenes use different subsets, always fair.
  const order = DIFFS.map((d, i) => DIFFS[(i * 5 + sceneIndex * 3) % DIFFS.length]);
  const seen = new Set(); const picked = [];
  for (const d of order) { if (!seen.has(d.id)) { seen.add(d.id); picked.push(d); } }
  return picked.slice(0, count);
}
export const TOTAL_DIFFERENCES = 96; // 12 scenes x 8 classic differences
