// Text and date formatting used across the site.
export const shortName = (name = "") =>
  name.replace(/\s*Committee\s*$/i, "").replace("Training & Development", "T&D").trim();

export const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

export const eventDate = (iso) => {
  const date = new Date(iso);
  return {
    day: date.toLocaleDateString("en-GB", { day: "2-digit" }),
    month: date.toLocaleDateString("en-GB", { month: "short" }),
    full: date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }),
  };
};

// A location that is only a room number ("304", "A12") reads as a room; anything else is already a place's name.
export const placeName = (location = "") => {
  const place = (location || "").trim();
  return /^[A-Za-z]?\d+[A-Za-z]?$/.test(place) ? `Room ${place}` : place;
};

// An event is over once its end time (or its start time, when it has no end) has passed.
export const isEventPast = (event) => {
  const end = event?.endTime || event?.eventTime;
  return end ? new Date(end) < new Date() : false;
};

export const summary = (text = "", length = 150) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > length ? `${flat.slice(0, length).replace(/\s\S*$/, "")}…` : flat;
};
