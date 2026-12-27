import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearSave, load, newGame, save } from '../src/systems/state';

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
});

describe('saving', () => {
  it('restores what was saved', () => {
    const s = newGame('Mitali', 7);
    s.money = 123;
    expect(save(s)).toBe(true);
    expect(load()).toEqual(s);
  });

  it('ignores a damaged save', () => {
    localStorage.setItem('pitha-utsav-save-v1', '{"version":1}');
    expect(load()).toBeNull();
    localStorage.setItem('pitha-utsav-save-v1', 'not json');
    expect(load()).toBeNull();
  });

  it('forgets the save when cleared', () => {
    save(newGame('T', 1));
    clearSave();
    expect(load()).toBeNull();
  });
});
