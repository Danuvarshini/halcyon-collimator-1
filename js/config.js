// Shared configuration and color palette for Halcyon Collimator.
// All world coordinates use a 1600x900 virtual reference frame that
// scales and centers cleanly inside any responsive viewport.

export const VIRTUAL_WIDTH = 1600;
export const VIRTUAL_HEIGHT = 900;

export const PALETTE = {
  // Sky & atmosphere
  skyTop: '#102838',
  skyMid: '#1f4e63',
  skyHorizon: '#63a2a8',
  sunGlow: 'rgba(255, 232, 184, 0.38)',

  // Ocean & tidepools
  oceanDeep: '#0e3649',
  oceanMid: '#185c70',
  oceanShallow: '#2d8b96',
  foam: 'rgba(225, 248, 252, 0.65)',
  poolDeep: '#0c4352',
  poolMid: '#197987',
  poolShallow: '#48b8b8',
  caustic: 'rgba(175, 250, 250, 0.28)',

  // Cove terrain & basalt cliffs
  sandLight: '#b9a88e',
  sandMid: '#8e7f6b',
  sandWet: '#5f5b52',
  cliffDark: '#1b2730',
  cliffMid: '#2c3d47',
  cliffLight: '#465b66',
  moss: '#3f6e59',

  // Sci-fi collimator machinery
  hullDark: '#1e2c35',
  hullLight: '#c8d6d9',
  hullAccent: '#487985',
  brassDark: '#7a5d32',
  brassLight: '#d3ad6b',
  cable: '#1b2226',

  // Energy beam
  beamCore: '#e8ffff',
  beamGlow: '#52f0ff',
  beamWarm: '#ffca72',
};

export const TIDEPOOLS = [
  { x: 430, y: 690, rx: 145, ry: 52, rot: -0.06, phase: 0.0 },
  { x: 760, y: 745, rx: 190, ry: 60, rot: 0.03, phase: 1.7 },
  { x: 1120, y: 700, rx: 155, ry: 54, rot: 0.07, phase: 3.1 },
  { x: 605, y: 625, rx: 92, ry: 30, rot: -0.02, phase: 4.5 },
  { x: 985, y: 635, rx: 105, ry: 32, rot: 0.04, phase: 2.3 },
];

export const MACHINERY_NODES = {
  emitter: { x: 255, y: 505 },
  relayA: { x: 615, y: 555 },
  relayB: { x: 970, y: 515 },
  collector: { x: 1345, y: 470 },
};
