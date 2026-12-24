import { videoImage } from './video-image';

/** Dishes that share a photo with the same dish under another id. */
const SAME: Record<string, string> = { sayadiyeh: 'sayadieh', mujadara: 'mujaddara', 'warak-enab': 'warak-inab' };
/** No openly licensed photo was found for these, so they show their video. */
const VIDEO_ONLY = new Set(['sheikh-mahshi', 'kebda-iskandarani', 'saloona', 'madrouba', 'kubbat-mosul', 'maftoul']);

export const dishImage = (dish: { id: string; videoId: string }) =>
  VIDEO_ONLY.has(dish.id) ? videoImage(dish.videoId) : `/arab-fit/${SAME[dish.id] ?? dish.id}.webp`;
