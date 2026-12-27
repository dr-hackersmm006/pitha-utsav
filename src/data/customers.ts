import type { RecipeId } from './recipes';

export type Mood = 'happy' | 'neutral' | 'angry';

export interface Look {
  skin: string;
  hair: string;
  top: string;
  accent: string;
  style: 'granny' | 'student' | 'tourist' | 'critic' | 'child' | 'uncle' | 'vip' | 'auntie';
}

export interface CustomerType {
  id: string;
  title: string;
  names: string[];
  look: Look;
  patience: number;
  tip: number;
  favorite?: RecipeId;
  /** Chance of asking for a nolen gur drizzle. */
  drizzle: number;
  maxQty: number;
  weight: number;
  /** Festival day-count before this type appears. */
  fromDay: number;
  special?: boolean;
  voicePitch: number;
  hello: string[];
  great: string[];
  ok: string[];
  bad: string[];
}

export const CUSTOMERS: CustomerType[] = [
  {
    id: 'granny',
    title: 'Grandmother',
    names: ['Thakurma Bela', 'Dida Rina'],
    patience: 75,
    tip: 0.1,
    favorite: 'bhapa',
    drizzle: 0.3,
    maxQty: 2,
    weight: 3,
    fromDay: 0,
    voicePitch: 1.15,
    look: { skin: '#c98e68', hair: '#d9d5d0', top: '#f4efe2', accent: '#7b4b94', style: 'granny' },
    hello: ['Shona, something warm for these old bones!', 'Make it like my mother did.'],
    great: ['Just like my village!', 'You have magic hands, child.'],
    ok: ['Not bad. A little more love next time.'],
    bad: ['Ahh, my knees waited longer than my tongue can bear.'],
  },
  {
    id: 'student',
    title: 'Hungry student',
    names: ['Rahul', 'Mitu', 'Arif'],
    patience: 50,
    tip: 0.02,
    favorite: 'chitoi',
    drizzle: 0.15,
    maxQty: 3,
    weight: 3,
    fromDay: 0,
    voicePitch: 1.0,
    look: { skin: '#b8794f', hair: '#1d1410', top: '#2f6fb3', accent: '#f2b632', style: 'student' },
    hello: ['Didi, quick! I have class!', 'I skipped breakfast for this.'],
    great: ['Darun! (Superb!)', 'Totally worth missing class.'],
    ok: ['Filled the stomach, at least.'],
    bad: ['My professor is faster than this.'],
  },
  {
    id: 'uncle',
    title: 'Regular',
    names: ['Babul Kaku', 'Mr. Sen'],
    patience: 62,
    tip: 0.08,
    favorite: 'patishapta',
    drizzle: 0.2,
    maxQty: 2,
    weight: 3,
    fromDay: 0,
    voicePitch: 0.75,
    look: { skin: '#a9704a', hair: '#3a2a22', top: '#e8d9b5', accent: '#8c2f2f', style: 'uncle' },
    hello: ['The usual, please!', 'I told the whole lane about you.'],
    great: ['Ki bhalo! (How good!)', 'Same time tomorrow!'],
    ok: ['Good. Yesterday was better.'],
    bad: ['Even a regular has limits.'],
  },
  {
    id: 'child',
    title: 'Child',
    names: ['Tuni', 'Piku'],
    patience: 46,
    tip: 0,
    favorite: 'patishapta',
    drizzle: 0.5,
    maxQty: 2,
    weight: 2,
    fromDay: 0,
    voicePitch: 1.7,
    look: { skin: '#c68a62', hair: '#24160f', top: '#e3526b', accent: '#ffd166', style: 'child' },
    hello: ['Ma gave me money! Pitha please!', 'The sweetest one!'],
    great: ['Yaaay! Mishti! (Sweet!)', 'You are the best!'],
    ok: ['It is okay...'],
    bad: ['I want to go home.'],
  },
  {
    id: 'tourist',
    title: 'Curious tourist',
    names: ['Emma', 'Kenji', 'Lucas'],
    patience: 68,
    tip: 0.2,
    drizzle: 0.25,
    maxQty: 2,
    weight: 2,
    fromDay: 0,
    voicePitch: 1.05,
    special: true,
    look: { skin: '#efc3a0', hair: '#b86b2d', top: '#2a9d8f', accent: '#e9c46a', style: 'tourist' },
    hello: ['What is a pitha? I must try!', 'My guidebook says: eat this!'],
    great: ['Incredible! I am writing home about this.', 'Bengal, I love you!'],
    ok: ['Interesting flavour!'],
    bad: ['Perhaps the guidebook was wrong.'],
  },
  {
    id: 'auntie',
    title: 'Festival visitor',
    names: ['Shompa Mashi', 'Nasrin Khala'],
    patience: 58,
    tip: 0.1,
    favorite: 'dudhPuli',
    drizzle: 0.2,
    maxQty: 3,
    weight: 2,
    fromDay: 1,
    voicePitch: 1.25,
    look: { skin: '#b67a55', hair: '#1a100c', top: '#d1495b', accent: '#f6c453', style: 'auntie' },
    hello: ['For the whole family, please!', 'I will judge it against my own recipe.'],
    great: ['Better than mine. Do not tell anyone!'],
    ok: ['Decent for a stall.'],
    bad: ['I should have cooked at home.'],
  },
  {
    id: 'critic',
    title: 'Food critic',
    names: ['Critic Dasgupta'],
    patience: 54,
    tip: 0.6,
    drizzle: 0.6,
    maxQty: 2,
    weight: 1,
    fromDay: 1,
    voicePitch: 0.85,
    special: true,
    look: { skin: '#b98260', hair: '#55504c', top: '#3d405b', accent: '#c1121f', style: 'critic' },
    hello: ['My readers expect perfection.', 'Impress me.'],
    great: ['Front page! A triumph of texture.'],
    ok: ['Competent. Not memorable.'],
    bad: ['My column will be... frank.'],
  },
  {
    id: 'vip',
    title: 'VIP guest',
    names: ['Zamindar Babu'],
    patience: 56,
    tip: 0.8,
    drizzle: 0.8,
    maxQty: 3,
    weight: 1,
    fromDay: 2,
    voicePitch: 0.65,
    special: true,
    look: { skin: '#c08a66', hair: '#20140e', top: '#6a1b4d', accent: '#f4c542', style: 'vip' },
    hello: ['Only your finest, with extra nolen gur!'],
    great: ['Magnificent! Keep the change.'],
    ok: ['Acceptable.'],
    bad: ['Is this how you treat a guest?'],
  },
];
