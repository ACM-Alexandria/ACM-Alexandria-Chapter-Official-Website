import { useMediaQuery } from "./useStaticScene";

// True on phones: anything narrower than Tailwind's `sm`, so it always agrees with the `sm:` and `max-sm:` classes.
// Use it only where the phone shows different content; plain layout changes belong in the classes.
export const usePhone = () => useMediaQuery("(width < 40rem)");
