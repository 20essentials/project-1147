import { create } from 'zustand';
import { combine } from 'zustand/middleware';

interface BackgroundState {
  mrandom: () => number;
  mfloor: (n: number) => number;
  mround: (n: number) => number;
  mceil: (n: number) => number;
  mabs: (n: number) => number;
  mmin: (...nums: number[]) => number;
  mmax: (...nums: number[]) => number;

  mPI: number;
  mPIS2: number;
  mPIS3: number;
  m2PI: number;
  m2PIS3: number;
  msin: (x: number) => number;
  mcos: (x: number) => number;
  matan2: (y: number, x: number) => number;

  mhypot: (...nums: number[]) => number;
  msqrt: (x: number) => number;
  rac3: number;
  rac3s2: number;
}

interface BackgroundActions {
  alea: (mini: number, maxi?: number) => number;
  intAlea: (mini: number, maxi?: number) => number;
  segLength: (
    p0: { x: number; y: number },
    p1: { x: number; y: number }
  ) => number;
  lerp: (
    p0: { x: number; y: number },
    p1: { x: number; y: number },
    alpha: number
  ) => { x: number; y: number };
}

export const useBackgroundStore = create(
  combine<BackgroundState, BackgroundActions>(
    {
      mrandom: Math.random,
      mfloor: Math.floor,
      mround: Math.round,
      mceil: Math.ceil,
      mabs: Math.abs,
      mmin: Math.min,
      mmax: Math.max,

      mPI: Math.PI,
      mPIS2: Math.PI / 2,
      mPIS3: Math.PI / 3,
      m2PI: Math.PI * 2,
      m2PIS3: (Math.PI * 2) / 3,
      msin: Math.sin,
      mcos: Math.cos,
      matan2: Math.atan2,

      mhypot: Math.hypot,
      msqrt: Math.sqrt,

      rac3: Math.sqrt(3),
      rac3s2: Math.sqrt(3) / 2
    },
    (_, get) => ({
      alea: (mini: number, maxi?: number) => {
        const { mrandom } = get();
        if (typeof maxi === 'undefined') return mini * mrandom();
        return mini + mrandom() * (maxi - mini);
      },

      intAlea: (mini: number, maxi?: number) => {
        const { mfloor, mrandom } = get();
        if (typeof maxi === 'undefined') return mfloor(mini * mrandom());
        return mini + mfloor(mrandom() * (maxi - mini));
      },

      segLength: (p0, p1) => {
        const { mhypot } = get();
        return mhypot(p0.x - p1.x, p0.y - p1.y);
      },

      lerp: (p0, p1, alpha) => {
        return {
          x: p0.x * (1 - alpha) + p1.x * alpha,
          y: p0.y * (1 - alpha) + p1.y * alpha
        };
      }
    })
  )
);
