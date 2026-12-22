import { useId, useRef, useState } from "react";
import Portrait from "../../ui/Portrait";
import TeamLogo from "../../ui/TeamLogo";
import CommitteeActions from "./CommitteeActions";
import { shortName, summary } from "../../../utils/format";
import { muted, secondaryButton } from "../../ui/uiStyles";

const LogoTile = ({ team, className = "" }) => (
  <div className={`flex items-center justify-center rounded-[1.25rem] bg-ocean-67 dark:bg-ocean-808 ${className}`}>
    <TeamLogo src={team.image} name={team.name} className="h-24 w-24 rounded-3xl !text-3xl" />
  </div>
);

// The chosen team: the photos of the people who run it, what it does, and what a visitor can do. The logo fills a
// missing head's place, or both, so every panel starts with a picture of the same height.
const TeamPanel = ({ team, committee, actions, myCommitteeId, onApply, onShowClub, isRegistrationModalOpen }) => (
  <>
    {team.board.length > 0 ? (
      <ul className="grid grid-cols-2 gap-2.5">
        {team.board.map((member) => (
          <li key={member.name}><Portrait member={member} aspect="aspect-[4/5]" /></li>
        ))}
        {team.board.length === 1 && <li aria-hidden="true"><LogoTile team={team} className="h-full" /></li>}
      </ul>
    ) : (
      <LogoTile team={team} className="aspect-[8/5]" />
    )}
    <div className="mt-4 flex items-start justify-between gap-3">
      <h3 className="text-pretty text-xl font-semibold leading-tight tracking-tight text-slate-900 dark:text-white">{team.name}</h3>
      {team.open && <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">Open</span>}
    </div>
    {team.description && <p className={`mt-2 text-pretty text-[15px] leading-relaxed ${muted}`}>{summary(team.description, 220)}</p>}
    {actions && (committee ? (
      <CommitteeActions
        committee={team}
        isMyCommittee={myCommitteeId != null && String(team.id) === String(myCommitteeId)}
        onApply={onApply}
        isRegistrationModalOpen={isRegistrationModalOpen}
        className="mt-4 flex flex-wrap gap-2.5 [&>*]:flex-auto [&>*]:justify-center [&>*]:whitespace-nowrap"
      />
    ) : onShowClub && (
      <button type="button" onClick={() => onShowClub(team.id)} className={`mt-4 w-full ${secondaryButton}`}>Club details</button>
    ))}
  </>
);

// Teams on phones: a row of logos to pick from, and the chosen team in full under it. It opens on the visitor's own
// committee if they have one. The panel can be swiped sideways too. The parent has the usual 1.25rem gutter, and the
// logos scroll past it when there are too many to fit. `actions` is off for past boards, where there is nothing to do.
const PhoneTeams = ({ label, teams, committee = false, actions = true, myCommitteeId = null, ...props }) => {
  const id = useId();
  const tabRefs = useRef([]);
  const touch = useRef(null);
  const [chosen, setChosen] = useState(null);
  const at = (key) => teams.findIndex((team) => key != null && String(team.id) === String(key));
  const index = Math.max(0, chosen != null ? at(chosen) : at(myCommitteeId));
  const team = teams[index];

  const choose = (i, focus = false) => {
    const next = Math.min(teams.length - 1, Math.max(0, i));
    const tab = tabRefs.current[next];
    setChosen(teams[next].id);
    if (focus) tab?.focus({ preventScroll: true });
    // Keeps the chosen logo in view in its row without moving the page.
    const row = tab?.parentElement;
    row?.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  };

  const onKeyDown = (e) => {
    const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: teams.length - 1 }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    choose(target, true);
  };

  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(index + (dx < 0 ? 1 : -1));
  };

  if (!team) return null;
  return (
    <div>
      {teams.length > 1 && (
        <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="relative -mx-5 flex overflow-x-auto overscroll-x-contain px-3 [scrollbar-width:none]">
          {teams.map((item, i) => {
            const active = i === index;
            return (
              <button
                key={item.id}
                ref={(el) => { tabRefs.current[i] = el; }}
                type="button"
                role="tab"
                id={`${id}-tab-${item.id}`}
                aria-selected={active}
                aria-controls={`${id}-panel`}
                aria-label={item.name}
                tabIndex={active ? 0 : -1}
                onClick={() => choose(i)}
                className="group flex min-w-[4.5rem] flex-1 flex-col items-center gap-2 rounded-xl py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ocean-316"
              >
                <span className={`rounded-[1.125rem] p-[3px] ring-2 transition-shadow duration-200 ${active ? "ring-ocean-573 dark:ring-ocean-316" : "ring-transparent"}`}>
                  <TeamLogo src={item.image} name={item.name} className="h-13 w-13 rounded-[0.9375rem] !text-base" />
                </span>
                <span className={`line-clamp-2 max-w-[6rem] px-0.5 text-xs leading-tight ${active ? "font-semibold text-slate-900 dark:text-white" : muted}`}>{shortName(item.name).replace(/\s*Club\s*$/i, "")}</span>
              </button>
            );
          })}
        </div>
      )}
      <div
        key={team.id}
        id={`${id}-panel`}
        role={teams.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={teams.length > 1 ? `${id}-tab-${team.id}` : undefined}
        onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={onTouchEnd}
        className={teams.length > 1 ? "mt-4" : ""}
        style={{ animation: "hp-fade 0.25s ease-out both" }}
      >
        <TeamPanel team={team} committee={committee} actions={actions} myCommitteeId={myCommitteeId} {...props} />
      </div>
    </div>
  );
};

export default PhoneTeams;
