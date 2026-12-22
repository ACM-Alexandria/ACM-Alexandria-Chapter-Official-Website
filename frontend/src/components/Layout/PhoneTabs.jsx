import { useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { FiBookOpen, FiBox, FiCalendar, FiChevronRight, FiFileText, FiHelpCircle, FiHome, FiMenu, FiMoon, FiRadio, FiSun, FiUserPlus, FiUsers, FiX } from "react-icons/fi";
import { HiOutlineArrowRightOnRectangle } from "react-icons/hi2";
import useOverlay from "../../hooks/useOverlay";
import { useSectionInView } from "../../hooks/useSectionInView";

const morePages = [
  { to: "/projects", label: "Projects", icon: FiBox },
  { to: "/boards", label: "Past boards", icon: FiUsers },
  { to: "/faq", label: "FAQ", icon: FiHelpCircle },
  { to: "/rules", label: "Rules", icon: FiFileText },
];

const row = "flex min-h-12 w-full items-center gap-3.5 px-4 text-left text-[15px] font-medium text-slate-800 transition-colors active:bg-ocean-31 dark:text-slate-100 dark:active:bg-white/5";
const group = "overflow-hidden rounded-2xl bg-white ring-1 ring-ocean-106 divide-y divide-ocean-69 dark:bg-ocean-820/60 dark:ring-white/10 dark:divide-white/10";
const rowIcon = "h-5 w-5 shrink-0 text-ocean-573 dark:text-ocean-316";

// Everything that isn't a tab: signing in or your account, the other pages, and the theme.
const MenuSheet = ({ open, onClose, user, isAuthenticated, isLoading, accountLinks, onLogout, dark, onToggleTheme }) => {
  const visible = useOverlay(open, onClose);
  // Rendered into <body>, above the tab bar, so no transformed ancestor can trap the fixed overlay.
  return createPortal(
    <div data-lenis-prevent className={`hp admin-ui fixed inset-0 z-50 sm:hidden ${visible ? "" : "pointer-events-none"}`} aria-hidden={!visible} inert={!open ? true : undefined}>
      <div className={`absolute inset-0 bg-ocean-931/60 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`} onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-x-0 bottom-0 max-h-[88svh] overflow-y-auto overscroll-contain rounded-t-3xl bg-ocean-31 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 text-slate-800 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-ocean-871 dark:text-slate-100 ${visible ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="flex items-center justify-between pb-3 pl-1">
          <div className="min-w-0">
            <p className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">Menu</p>
            {isAuthenticated && <p className="truncate text-sm text-slate-600 dark:text-ocean-239">{user?.email}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close menu" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-600 active:bg-ocean-67 dark:text-ocean-239 dark:active:bg-white/10"><FiX className="h-5 w-5" aria-hidden="true" /></button>
        </div>

        <div className="space-y-3">
          {!isLoading && !isAuthenticated && (
            <div className="grid grid-cols-2 gap-3">
              <Link to="/login" onClick={onClose} className="flex h-12 items-center justify-center rounded-xl bg-white text-[15px] font-semibold text-ocean-676 ring-1 ring-ocean-106 dark:bg-transparent dark:text-ocean-222 dark:ring-white/20">Sign in</Link>
              <Link to="/register" onClick={onClose} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-ocean-676 text-[15px] font-semibold text-white dark:bg-ocean-461 dark:text-ocean-910"><FiUserPlus className="h-[18px] w-[18px]" aria-hidden="true" />Join us</Link>
            </div>
          )}
          {isAuthenticated && (
            <div className={group}>
              {accountLinks.map(({ to, label, icon }) => <Link key={to} to={to} onClick={onClose} className={row}>{icon}{label}</Link>)}
            </div>
          )}
          <nav aria-label="More pages" className={group}>
            {morePages.map(({ to, label, icon }) => {
              const Icon = icon;
              return <Link key={to} to={to} onClick={onClose} className={row}><Icon className={rowIcon} aria-hidden="true" /><span className="flex-1">{label}</span><FiChevronRight className="h-4 w-4 text-slate-400 dark:text-ocean-239" aria-hidden="true" /></Link>;
            })}
          </nav>
          <div className={group}>
            <button type="button" onClick={onToggleTheme} className={row}>
              {dark ? <FiSun className={rowIcon} aria-hidden="true" /> : <FiMoon className={rowIcon} aria-hidden="true" />}{dark ? "Light mode" : "Dark mode"}
            </button>
            {isAuthenticated && (
              <button type="button" onClick={() => { onClose(); onLogout(); }} className={`${row} !text-red-600 dark:!text-red-400`}>
                <HiOutlineArrowRightOnRectangle className="h-5 w-5 shrink-0" aria-hidden="true" />Log out
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

const tab = "relative flex h-full w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium max-[350px]:text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ocean-461";
const on = "text-ocean-676 dark:text-white";
const off = "text-slate-500 dark:text-ocean-239";

// Each link's icon and the pages that belong to it. `to` is where it leads from a page other than home, when the
// section has a page of its own.
const places = {
  Home: { icon: FiHome },
  People: { icon: FiUsers, path: "/boards" },
  Events: { icon: FiCalendar, path: "/events", to: "/events" },
  Programs: { icon: FiBookOpen, path: "/programs", to: "/programs" },
  Radio: { icon: FiRadio, path: "/radio", to: "/radio" },
};
// Links with no room in the bar: they are in the menu instead.
const inMenu = ["Projects"];
// Home stays lit through the lighthouse below the hero, and People through the committees and clubs.
const covers = { top: ["top", "pharos"], people: ["people", "committees", "clubs"] };

// Phones only: the navigation bar's links as a bar at the bottom of the screen, within reach of a thumb, with everything
// else in a menu sheet. Home comes first and leads to the top of the home page. `links` are the same [href, label]
// pairs the top bar shows on larger screens. On home each one glides to its section and lights up while that section is
// on screen; on other pages it opens the full page. A page with its own bottom bar (an open event's register button)
// passes `hidden`.
const PhoneTabs = ({ links, hidden = false, ...account }) => {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const all = [[pathname === "/" ? "#top" : "/", "Home"], ...links.filter(([, label]) => !inMenu.includes(label))];
  const current = useSectionInView(all.filter(([href]) => href.startsWith("#")).map(([href]) => href.slice(1)).join(" "), covers);
  const { isAuthenticated, user } = account;

  const tabs = all.map(([href, label]) => {
    const { icon = FiFileText, path, to } = places[label] || {};
    const onPage = href.startsWith("#");
    return { label, icon, href: onPage ? href : to || href, active: onPage ? href === `#${current}` : Boolean(path) && pathname.startsWith(path) };
  });

  return (
    <>
      {!hidden && (
        <nav aria-label="Main" className="phone-bar admin-ui fixed inset-x-0 bottom-0 z-40 border-t border-ocean-106 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden dark:border-white/10 dark:bg-ocean-871/95">
          <ul className="grid h-14 auto-cols-fr grid-flow-col">
            {tabs.map(({ label, icon, href, active }) => {
              const Icon = icon;
              const body = <><Icon className="h-[22px] w-[22px]" aria-hidden="true" />{label}{active && <span aria-hidden="true" className="absolute top-0 h-0.5 w-8 rounded-b-full bg-ocean-676 dark:bg-gold-180" />}</>;
              const props = { className: `${tab} ${active ? on : off}`, "aria-current": active ? (href.startsWith("#") ? "location" : "page") : undefined };
              return <li key={label}>{href.startsWith("#") ? <a href={href} {...props}>{body}</a> : <Link to={href} {...props}>{body}</Link>}</li>;
            })}
            <li>
              <button type="button" onClick={() => setMenuOpen(true)} aria-haspopup="dialog" aria-expanded={menuOpen} className={`${tab} ${menuOpen ? on : off}`}>
                {isAuthenticated
                  ? <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-ocean-676 text-[11px] text-white dark:bg-ocean-461 dark:text-ocean-910" aria-hidden="true">{user?.email?.[0]?.toUpperCase() || "U"}</span>
                  : <FiMenu className="h-[22px] w-[22px]" aria-hidden="true" />}
                Menu
              </button>
            </li>
          </ul>
        </nav>
      )}
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} {...account} />
    </>
  );
};

export default PhoneTabs;
