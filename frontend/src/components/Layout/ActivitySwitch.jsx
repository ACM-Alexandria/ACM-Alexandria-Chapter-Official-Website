import { NavLink } from "react-router-dom";
import { segment, segmentTrack } from "../ui/segmented";

// Phones only: the tab bar has one "Events" tab, so the events and programs pages link to each other from here.
const ActivitySwitch = () => (
  <nav aria-label="Events and programs" className={`mb-5 sm:hidden ${segmentTrack}`}>
    {[["/events", "Events"], ["/programs", "Programs"]].map(([to, label]) => (
      <NavLink key={to} to={to} className={({ isActive }) => segment(isActive)}>{label}</NavLink>
    ))}
  </nav>
);

export default ActivitySwitch;
