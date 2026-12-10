export const icons = {
  menu: ['M4 7h16M4 12h16M4 17h16'],
  close: ['M6 6l12 12M18 6L6 18'],
  channel: [
    'M21 11.5a8.5 8.5 0 01-8.5 8.5c-1.35 0-2.6-.32-3.7-.9L4 20l1-4.6A8.46 8.46 0 013.5 11.5 8.5 8.5 0 0112 3a8.5 8.5 0 019 8.5z'
  ],
  source: ['M9 8l-4 4 4 4', 'M15 8l4 4-4 4'],
  share: ['M12 15V3', 'M12 3L8 7', 'M12 3l4 4', 'M4 14v5a2 2 0 002 2h12a2 2 0 002-2v-5'],
  check: ['M5 12l4 4L19 6'],
  docs: ['M4 5.5C4 4.67 4.67 4 5.5 4H12v16H5.5A1.5 1.5 0 014 18.5v-13z', 'M20 5.5c0-.83-.67-1.5-1.5-1.5H12v16h6.5a1.5 1.5 0 001.5-1.5v-13z'],
  stats: ['M5 20V10', 'M12 20V4', 'M19 20v-7'],
  chevron: ['M9 6l6 6-6 6']
} as const;

export type IconName = keyof typeof icons;
