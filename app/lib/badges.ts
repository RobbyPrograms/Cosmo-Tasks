export const PATCH_TYPES = {
  FIRST_LAUNCH: 'first_launch',
  ORBIT_LOCKED: 'orbit_locked',
  DEEP_SPACE: 'deep_space',
  CENTURION: 'centurion',
  SPEED_RUN: 'speed_run',
} as const;

export type PatchType = (typeof PATCH_TYPES)[keyof typeof PATCH_TYPES];

export const PATCH_CATALOG: { type: PatchType; label: string; desc: string }[] = [
  {
    type: PATCH_TYPES.FIRST_LAUNCH,
    label: 'FIRST LAUNCH',
    desc: 'Complete mission #1.',
  },
  {
    type: PATCH_TYPES.ORBIT_LOCKED,
    label: 'ORBIT LOCKED',
    desc: '7-day streak.',
  },
  {
    type: PATCH_TYPES.DEEP_SPACE,
    label: 'DEEP SPACE',
    desc: '30-day streak.',
  },
  {
    type: PATCH_TYPES.CENTURION,
    label: 'CENTURION',
    desc: '100 missions complete.',
  },
  {
    type: PATCH_TYPES.SPEED_RUN,
    label: 'SPEED RUN',
    desc: '5 missions in one day.',
  },
];
