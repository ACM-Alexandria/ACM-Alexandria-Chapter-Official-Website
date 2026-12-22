// Batch (graduation year) options shown in profile forms.
const FIRST_YEAR = 2020;
const LAST_YEAR = 2030;

export const BATCHES = [
  `Before ${FIRST_YEAR}`,
  ...Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => String(FIRST_YEAR + i)),
];
