export type UpgradeId = 'tawa' | 'steamer' | 'brass' | 'cooler' | 'decor' | 'counter' | 'bench';

export interface Upgrade {
  id: UpgradeId;
  name: string;
  desc: string;
  costs: number[];
  group: string;
}

export const UPGRADES: Upgrade[] = [
  {
    id: 'tawa',
    name: 'Second tawa',
    desc: 'Cook two griddle pithas at once.',
    costs: [450],
    group: 'Cooking space',
  },
  {
    id: 'steamer',
    name: 'Second steamer',
    desc: 'Steam two batches at once.',
    costs: [450],
    group: 'Cooking space',
  },
  {
    id: 'brass',
    name: 'Brass cookware',
    desc: 'Wider green "perfect" window and slower burning.',
    costs: [300, 600, 1100],
    group: 'Equipment',
  },
  {
    id: 'cooler',
    name: 'Clay cooler',
    desc: 'Less milk and coconut spoils overnight.',
    costs: [250, 500, 900],
    group: 'Storage',
  },
  {
    id: 'decor',
    name: 'Festival decoration',
    desc: 'Lanterns and alpana draw more visitors and bigger tips.',
    costs: [220, 480, 900],
    group: 'Stall',
  },
  {
    id: 'counter',
    name: 'Long serving counter',
    desc: 'Hold 3 more finished pithas and keep them warm longer.',
    costs: [280],
    group: 'Stall',
  },
  {
    id: 'bench',
    name: 'Waiting bench',
    desc: 'Room for a 4th customer.',
    costs: [350],
    group: 'Stall',
  },
];
