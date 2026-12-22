// The words of the chapter's logo, set beside the lighthouse as live text so they stay sharp at header size. ACM requires
// "ACM Chapter" to be legible in a chapter's logo. Larger places use the drawn version, acm-chapter-logo(-dark).svg.
const ChapterName = ({ className = "" }) => (
  <span className={`block whitespace-nowrap text-left ${className}`}>
    <span className="block text-base font-bold leading-tight tracking-[-0.01em] sm:text-lg sm:leading-tight">ACM Chapter</span>{" "}
    <span className="block text-xs font-medium leading-tight opacity-85 sm:text-[13px]">Alexandria University</span>
  </span>
);

export default ChapterName;
