// Twinlight Atelier — shared constants: panel geometry, difficulties, modes, scoring.
export const PANEL_W = 600;
export const PANEL_H = 540;
export const CANVAS_W = 1280;
export const CANVAS_H = 592;
export const PANEL_X = [24, 656];
export const PANEL_Y = 22;

export const DIFFICULTIES = {
  cozy:    { id: 'cozy',    label: 'Cozy',    diffs: 7,  seconds: 300, hitR: 46, missPenalty: 0,  hintCost: 40,  blurb: '7 shifts · no clock bite' },
  classic: { id: 'classic', label: 'Classic', diffs: 9,  seconds: 210, hitR: 40, missPenalty: 5,  hintCost: 75,  blurb: '9 shifts · miss −5s' },
  expert:  { id: 'expert',  label: 'Expert',  diffs: 10, seconds: 150, hitR: 34, missPenalty: 8,  hintCost: 120, blurb: '10 shifts · miss −8s' },
};

export const MODES = {
  campaign: { id: 'campaign', label: 'Campaign', blurb: 'Four paintings, rising stakes' },
  remix:    { id: 'remix',    label: 'Remix',    blurb: 'Shuffled shifts, endless' },
  blitz:    { id: 'blitz',    label: 'Blitz 90', blurb: '90 seconds flat' },
  zen:      { id: 'zen',      label: 'Zen',      blurb: 'No timer, just looking' },
};

export const SCORE = {
  findBase: 100,
  comboStep: 25,
  comboWindowMs: 9000,
  timeBonusPerSecond: 2,
  starThresholds: [0.45, 0.68, 0.86],
};

export const PALETTE = {
  ink: '#17203a',
  paper: '#fff7e8',
  gold: '#ffb703',
  coral: '#ff5d5d',
  mint: '#2ec4a6',
  violet: '#6c5ce7',
};
