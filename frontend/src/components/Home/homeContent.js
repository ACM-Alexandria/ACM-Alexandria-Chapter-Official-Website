// Wording and figures shown on the home page.
export const tagline = "The Alexandria University ACM Student Chapter, where students learn, build and grow together through committees, clubs and events.";
export const contactEmail = "alexandria.acm.chapter@gmail.com";

// The closing call to action of the lighthouse scene: it scrolls to the chapter's people.
export const meetCta = { href: "#people", label: "Meet the chapter" };

// The line the lighthouse's beam lights up, word by word.
export const pharosSentence = "Alexandria lit the way for the ancient world. We light the way into computing.";
// The same line as phones set it, in short lines that fit beside the lighthouse.
export const pharosLines = [["Alexandria", "lit the way", "for the ancient", "world."], ["We light", "the way into", "computing."]];

// The hero's three totals from /api/stats, each rounded down to the nearest ten and shown with a "+"
// (exact below ten): every user account, ACM members (members and the three boards), and event plus
// program registrations.
export const heroStats = (stats) => {
  if (!stats) return [];
  const round = (n) => (n >= 10 ? { value: Math.floor(n / 10) * 10, suffix: "+" } : { value: n, suffix: "" });
  return [
    { key: "users", label: "Users", ...round(stats.users) },
    { key: "members", label: "ACM members", ...round(stats.members) },
    { key: "registrations", label: "Registrations", ...round(stats.eventRegistrations + stats.programRegistrations) },
  ];
};
