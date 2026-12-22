// The chapter's official name (ACM requires "School Name ACM Student Chapter") on two lines, to sit beside the logo.
const ChapterName = ({ className = "" }) => (
  <span className={`block whitespace-nowrap text-left leading-tight ${className}`}>
    <span className="block text-xs font-medium opacity-85">Alexandria University</span>{" "}
    <span className="block text-[15px] font-semibold sm:text-base sm:leading-tight">ACM Student Chapter</span>
  </span>
);

export default ChapterName;
