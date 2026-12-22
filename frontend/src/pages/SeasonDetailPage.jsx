import { Link, useParams } from "react-router-dom";
import { FiAlertCircle, FiArrowLeft, FiMic, FiPlay, FiUser } from "react-icons/fi";
import SiteLayout from "../components/Layout/SiteLayout";
import PageHero from "../components/Layout/PageHero";
import EmptyState from "../components/ui/EmptyState";
import Reveal from "../components/ui/Reveal";
import { fetchSeasonById } from "../services/homePageService";
import useDetails from "../hooks/useDetails";
import usePageMeta from "../hooks/usePageMeta";
import { card, muted, secondaryButton, skeleton } from "../components/ui/uiStyles";

const backLink = "inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-white/10";

// One episode: the thumbnail opens it (on YouTube or wherever it's published), with its number, host, and guest.
// Phones lay it out as a row, thumbnail first, so a season of fifteen episodes stays a quick scan.
const EpisodeCard = ({ episode, index }) => (
  <Reveal delay={(index % 4) * 70} className="h-full">
    <a href={episode.url} target="_blank" rel="noopener noreferrer" className={`group flex h-full overflow-hidden rounded-[1.25rem] sm:rounded-3xl max-sm:items-center max-sm:gap-3.5 max-sm:p-2.5 sm:flex-col transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-461 ${card}`}>
      <div className="relative aspect-video overflow-hidden max-sm:w-[7.75rem] max-sm:shrink-0 max-sm:rounded-xl bg-ocean-67 dark:bg-ocean-808">
        {episode.imageUrl && <img src={episode.imageUrl} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" loading="lazy" />}
        <span className="absolute inset-0 flex items-center justify-center bg-ocean-931/35 opacity-0 transition-opacity group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ocean-676 shadow-lg"><FiPlay className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" /></span>
        </span>
        <span className="absolute bottom-3 right-3 hidden rounded-full sm:block bg-ocean-931/75 px-2.5 py-0.5 text-xs font-semibold text-white">Episode {episode.episodeNumber}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col sm:p-5">
        <p className="mb-0.5 text-xs font-semibold text-ocean-573 sm:hidden dark:text-ocean-316">Episode {episode.episodeNumber}</p>
        <h3 className="line-clamp-2 text-base font-semibold tracking-tight text-slate-900 dark:text-white">{episode.title}</h3>
        <dl className={`max-sm:[&_dd]:truncate max-sm:[&_div]:min-w-0 grid gap-0.5 pt-1.5 text-sm sm:mt-auto sm:gap-1.5 sm:pt-4 max-sm:[&_svg]:hidden ${muted}`}>
          <div className="flex items-center gap-2"><FiUser className="h-4 w-4 shrink-0" aria-hidden="true" /><dt className="sr-only">Host</dt><dd>Hosted by <span className="font-semibold text-slate-800 dark:text-slate-100">{episode.host || "the chapter"}</span></dd></div>
          {episode.guest && <div className="flex items-center gap-2"><FiMic className="h-4 w-4 shrink-0" aria-hidden="true" /><dt className="sr-only">Guest</dt><dd>With <span className="font-semibold text-slate-800 dark:text-slate-100">{episode.guest}</span></dd></div>}
        </dl>
      </div>
    </a>
  </Reveal>
);

// A season of ACM Radio with all its episodes in order.
const SeasonDetailPage = () => {
  const { id } = useParams();
  const { data: season, loading, error } = useDetails(true, id, fetchSeasonById, "We couldn't load this season. Please try again later.");
  const episodes = season?.episodes ? [...season.episodes].sort((a, b) => a.episodeNumber - b.episodeNumber) : [];
  const ready = !loading && season;
  usePageMeta("season", ready ? {
    title: `ACM Radio Season ${season.seasonNumber}`,
    description: `All ${episodes.length} ${episodes.length === 1 ? "episode" : "episodes"} of ACM Radio Season ${season.seasonNumber}: conversations with members, guests and alumni of the Alexandria University ACM Student Chapter.`,
    image: season.imageUrl,
  } : undefined);

  return (
    <SiteLayout>
      <PageHero
        eyebrow="ACM Radio"
        title={ready ? `Season ${season.seasonNumber}` : loading ? "Loading season…" : "Season"}
        text={ready ? `${episodes.length} ${episodes.length === 1 ? "episode" : "episodes"} of conversations with members, guests, and alumni.` : undefined}
        media={ready && season.imageUrl ? <img src={season.imageUrl} alt="" className="h-24 w-24 rounded-2xl sm:rounded-[2rem] object-cover shadow-[0_24px_60px_-24px_color-mix(in_srgb,var(--color-black)_60%,transparent)] ring-1 ring-white/15 sm:h-48 sm:w-48" /> : undefined}
      >
        <Link to="/radio" className={backLink}><FiArrowLeft className="h-4 w-4" aria-hidden="true" />All seasons</Link>
      </PageHero>
      <div className="mx-auto max-w-[1280px] px-5 pb-12 pt-6 sm:px-8 sm:py-20">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => <div key={i} className={`aspect-[4/5] rounded-3xl ${skeleton}`} />)}
          </div>
        ) : error ? (
          <EmptyState icon={FiAlertCircle} tone="error" title="Something went wrong" text={error}>
            <Link to="/radio" className={secondaryButton}>Back to all seasons</Link>
          </EmptyState>
        ) : episodes.length === 0 ? (
          <EmptyState icon={FiMic} title="No episodes yet" text="This season is being recorded. Check back soon." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {episodes.map((episode, i) => <EpisodeCard key={episode.id} episode={episode} index={i} />)}
          </div>
        )}
      </div>
    </SiteLayout>
  );
};

export default SeasonDetailPage;
