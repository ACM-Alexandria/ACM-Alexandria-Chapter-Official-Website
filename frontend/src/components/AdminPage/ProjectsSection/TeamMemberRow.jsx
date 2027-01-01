import { useEffect, useId, useRef, useState } from "react";
import { FiCheck, FiX } from "react-icons/fi";
import { MdDragIndicator } from "react-icons/md";
import { searchUsers } from "../../../services/adminService";
import Avatar from "../../ui/Avatar";
import { fieldClass, hintClass } from "../SharedComponents/adminStyles";

const RESULTS_MAX = 6;

// Accounts matching what is typed, a moment after typing stops. `users` is null until there is an answer.
const useAccountSearch = (query, active) => {
  const [answer, setAnswer] = useState({ query: "", users: null, failed: false });
  const wanted = active && query.length >= 2 ? query : "";
  useEffect(() => {
    if (!wanted) return undefined;
    let current = true;
    const timer = setTimeout(() => {
      searchUsers(wanted, "", 0, RESULTS_MAX)
        .then((page) => { if (current) setAnswer({ query: wanted, users: page.content || [], failed: false }); })
        .catch(() => { if (current) setAnswer({ query: wanted, users: [], failed: true }); });
    }, 250);
    return () => { current = false; clearTimeout(timer); };
  }, [wanted]);
  return wanted && answer.query === wanted ? answer : { users: null, failed: false };
};

const LinkedMember = ({ member, onUnlink }) => (
  <div className="flex h-10 min-w-0 items-center gap-2.5 rounded-lg border border-ocean-106 bg-ocean-31 pl-2 dark:border-ocean-745 dark:bg-ocean-845/60 sm:col-span-2">
    <Avatar name={member.name} src={member.imageUrl} className="h-7 w-7 text-[11px]" />
    <span className="min-w-0 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{member.name}</span>
    <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"><FiCheck className="h-3.5 w-3.5" aria-hidden="true" />Linked</span>
    <button type="button" onClick={onUnlink} aria-label={`Choose someone else instead of ${member.name}`} title="Choose someone else" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461 dark:text-slate-400 dark:hover:text-slate-100"><FiX className="h-4 w-4" aria-hidden="true" /></button>
  </div>
);

// On phones the name shares a line with the handle and the remove button, and the other fields go under them.
const below = "max-sm:order-last max-sm:col-span-full";

// One person on the team. `dragHandle` has the handle's props, and `dropLine` is where to show that a dragged row would
// land: "above", "below" or nothing. Typing searches the site's accounts; picking one links it, and leaving the text as it is
// keeps a plain name for someone who has no account.
const TeamMemberRow = ({ member, linkedIds, onChange, removeButton, dragHandle, dragging, dropLine }) => {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const nameRef = useRef(null);
  const roleRef = useRef(null);
  const closing = useRef(null);
  useEffect(() => () => clearTimeout(closing.current), []);
  const query = member.name.trim();
  const { users, failed } = useAccountSearch(query, open && !member.userId);
  const canPick = (user) => user.name?.trim() && !linkedIds.includes(user.id);
  const showList = open && !member.userId && query.length >= 2;

  const pick = (user) => {
    if (!canPick(user)) return;
    onChange({ userId: user.id, name: user.name.trim(), imageUrl: user.profile_image_url || "", linkedinUrl: "" });
    setOpen(false);
    setActive(-1);
    roleRef.current?.focus();
  };

  const unlink = () => {
    onChange({ userId: null, name: "", imageUrl: "", linkedinUrl: "" });
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  const show = () => { clearTimeout(closing.current); setOpen(true); };
  // Closing the list moves what is under it, so wait for a click there to finish first
  const hideSoon = () => { closing.current = setTimeout(() => setOpen(false), 200); };

  const handleKeys = (event) => {
    if (!showList) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && users?.length) {
      event.preventDefault();
      setActive((i) => (i + step + users.length) % users.length);
    } else if (event.key === "Enter") {
      // Never saves the whole form from here
      event.preventDefault();
      if (users?.[active]) pick(users[active]);
    } else if (event.key === "Escape") {
      event.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div className={`relative grid grid-cols-[auto_minmax(0,1fr)_auto] gap-2 max-sm:pb-2 sm:grid-cols-[auto_repeat(3,minmax(0,1fr))_auto] ${dragging ? "opacity-50" : ""}`}>
      {dropLine && <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 h-0.5 rounded-full bg-ocean-461 ${dropLine === "above" ? "-top-1.5" : "-bottom-1.5"}`} />}
      <button
        type="button"
        title="Drag to reorder"
        className="-ml-1.5 flex h-10 w-8 cursor-grab touch-none select-none items-center justify-center rounded-lg text-slate-500 transition-colors hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461/50 active:cursor-grabbing disabled:cursor-default disabled:opacity-30 dark:text-slate-400 dark:hover:text-slate-100"
        {...dragHandle}
      >
        <MdDragIndicator className="h-5 w-5" aria-hidden="true" />
      </button>
      {member.userId ? (
        <LinkedMember member={member} onUnlink={unlink} />
      ) : (
        <>
          <input
            ref={nameRef}
            role="combobox"
            aria-label="Member name"
            aria-autocomplete="list"
            aria-expanded={showList}
            aria-controls={showList ? listId : undefined}
            aria-activedescendant={showList && users?.[active] ? `${listId}-${active}` : undefined}
            autoComplete="off"
            placeholder="Search name or email"
            maxLength={80}
            value={member.name}
            onChange={(event) => { onChange({ name: event.target.value }); show(); setActive(-1); }}
            onFocus={show}
            onBlur={hideSoon}
            onKeyDown={handleKeys}
            className={fieldClass}
          />
          <input type="text" inputMode="url" autoCapitalize="none" aria-label="LinkedIn address" placeholder="LinkedIn (optional)" maxLength={500} value={member.linkedinUrl} onChange={(event) => onChange({ linkedinUrl: event.target.value })} className={`${fieldClass} ${below}`} />
        </>
      )}
      <input ref={roleRef} aria-label="Role" placeholder="Role in the project" maxLength={80} value={member.role} onChange={(event) => onChange({ role: event.target.value })} className={`${fieldClass} ${below}`} />
      {removeButton}
      {showList && (
        // In the flow of the form, so the scrolling dialog never cuts it off
        <div className="col-span-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-ocean-745 dark:bg-ocean-890">
          {users?.length > 0 ? (
            <ul id={listId} role="listbox" aria-label="Accounts">
              {users.map((user, i) => {
                const pickable = canPick(user);
                return (
                  <li
                    key={user.id}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    aria-disabled={!pickable}
                    // Keeps the focus in the field, so the list is still there for the click
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => pick(user)}
                    className={`flex min-h-12 items-center gap-3 px-3 py-1.5 ${pickable ? "cursor-pointer" : "cursor-not-allowed opacity-60"} ${i === active ? "bg-ocean-31 dark:bg-ocean-845" : ""}`}
                  >
                    <Avatar name={user.name || user.email} src={user.profile_image_url} className="h-8 w-8 text-xs" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{user.name || "No name on this account"}</span>
                      <span className="block truncate text-xs text-slate-600 dark:text-slate-400">{user.email}</span>
                    </span>
                    {linkedIds.includes(user.id) && <span className={hintClass}>Already on the team</span>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p id={listId} role="status" className={`px-3 py-2.5 ${hintClass}`}>
              {!users ? "Searching…" : failed ? "Couldn't search the accounts. Try again." : query.includes("@") ? "No account has this email." : `No account matches. “${query}” will be shown as a plain name.`}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default TeamMemberRow;
