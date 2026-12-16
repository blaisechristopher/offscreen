import type { Transition } from 'framer-motion';
import type { AppTab } from '../types/offscreen';

// Material You / Google Pixel Motion Tokens
export const PIXEL_EASE: [number, number, number, number] = [0.2, 0.0, 0.0, 1.0];

export const PIXEL_SPRING: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 28,
  mass: 0.9,
};

export const PIXEL_SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 440,
  damping: 26,
  mass: 0.8,
};

export const PIXEL_TAP = { scale: 0.96 };
export const PIXEL_HOVER = { y: -2 };

export const TAB_ORDER: AppTab[] = ['quest', 'timer', 'scrapbook', 'bucket'];

export function getTabDirection(from: AppTab, to: AppTab): number {
  const fromIdx = TAB_ORDER.indexOf(from);
  const toIdx = TAB_ORDER.indexOf(to);
  if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return 0;
  return toIdx > fromIdx ? 1 : -1;
}

export function getStaggerDelay(index: number, stepSeconds = 0.03, maxSeconds = 0.36): number {
  if (index <= 0) return 0;
  return Math.min(index * stepSeconds, maxSeconds);
}
