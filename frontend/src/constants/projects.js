import { FaApple, FaGooglePlay } from "react-icons/fa";
import { FiGlobe } from "react-icons/fi";

export const PROJECT_STATUSES = {
  LIVE: "Live",
  COMING_SOON: "Coming soon",
  IN_DEVELOPMENT: "In development",
};

// Where a project can be opened. `action` is the button on the project's page.
export const PROJECT_LINK_TYPES = {
  WEBSITE: { label: "Website", action: "Open website", icon: FiGlobe },
  GOOGLE_PLAY: { label: "Google Play", action: "Google Play", icon: FaGooglePlay },
  APP_STORE: { label: "App Store", action: "App Store", icon: FaApple },
};
