// Shared configuration and color palette for Halcyon Collimator.
// All world coordinates use a 1600x900 virtual reference frame that
// scales and centers cleanly inside any responsive viewport.

export const VIRTUAL_WIDTH = 1600;
export const VIRTUAL_HEIGHT = 900;

export const PALETTE = {
  // Sky & atmosphere
  skyTop: '#0b1e2d',
  skyMid: '#184459',
  skyHorizon: '#4e919c',
  skyWarm: '#c8a98a',
  sunGlow: 'rgba(255, 228, 178, 0.44)',

  // Ocean & tidepools
  oceanDeep: '#0a2b3d',
  oceanMid: '#135266',
  oceanShallow: '#257d8a',
  foam: 'rgba(225, 250, 255, 0.72)',
  poolDeep: '#083a4a',
  poolMid: '#127a8c',
  poolShallow: '#3ee8dc',
  poolGlow: 'rgba(72, 245, 232, 0.42)',
  caustic: 'rgba(182, 255, 250, 0.34)',

  // Cove terrain & basalt cliffs
  sandLight: '#b9a88e',
  sandMid: '#7d7262',
  sandWet: '#474945',
  cliffDark: '#121d26',
  cliffMid: '#1f303b',
  cliffLight: '#364c59',
  cliffRim: '#5c7e8a',
  moss: '#2f6152',

  // Sci-fi collimator machinery
  hullDark: '#1a2730',
  hullLight: '#cedce0',
  hullAccent: '#427785',
  brassDark: '#6e522b',
  brassLight: '#dab471',
  cable: '#151c20',

  // Energy beam
  beamCore: '#f0ffff',
  beamGlow: '#52f0ff',
  beamWarm: '#ffca72',
};

export const TIDEPOOLS = [
  { x: 430, y: 690, rx: 145, ry: 52, rot: -0.06, phase: 0.0, hue: 'cyan' },
  { x: 760, y: 745, rx: 195, ry: 62, rot: 0.03, phase: 1.7, hue: 'teal' },
  { x: 1120, y: 700, rx: 155, ry: 54, rot: 0.07, phase: 3.1, hue: 'cyan' },
  { x: 605, y: 625, rx: 95, ry: 31, rot: -0.02, phase: 4.5, hue: 'aqua' },
  { x: 985, y: 635, rx: 108, ry: 33, rot: 0.04, phase: 2.3, hue: 'teal' },
];

export const MACHINERY_NODES = {
  emitter: { x: 255, y: 505 },
  relayA: { x: 615, y: 555 },
  relayB: { x: 970, y: 515 },
  collector: { x: 1345, y: 470 },
};

export const TARGET_APERTURES = [
  { id: 'ap1', x: 430, y: 530, r: 22, label: 'AP-1', phase: 0.0 },
  { id: 'ap2', x: 792, y: 535, r: 22, label: 'AP-2', phase: 1.9 },
  { id: 'ap3', x: 1158, y: 492, r: 22, label: 'AP-3', phase: 3.4 },
];

export const LEVEL_2_NODES = {
  emitter: { x: 240, y: 470 },
  relayA: { x: 590, y: 445 },
  relayB: { x: 990, y: 590 },
  collector: { x: 1360, y: 485 },
};

export const LEVEL_2_APERTURES = [
  { id: 'ap1', x: 415, y: 458, r: 20, label: 'AP-1', phase: 0.0 },
  { id: 'ap2', x: 725, y: 495, r: 20, label: 'AP-2', phase: 1.3 },
  { id: 'ap3', x: 865, y: 545, r: 20, label: 'AP-3', phase: 2.6 },
  { id: 'ap4', x: 1175, y: 538, r: 20, label: 'AP-4', phase: 3.9 },
];

export function getLevelLayout(level) {
  if (level >= 2) {
    return {
      nodes: LEVEL_2_NODES,
      apertures: LEVEL_2_APERTURES,
    };
  }
  return {
    nodes: MACHINERY_NODES,
    apertures: TARGET_APERTURES,
  };
}
