import Marquee from "../../ui/Marquee";

// The sliding row of chapter photos, right under the lighthouse scene so its blue flows into it (on
// phones, the hero's sea).
const GallerySection = ({ images }) => (
  <section aria-label="Gallery" className="bg-ocean-794 pb-6 pt-1 sm:pb-14 sm:pt-6 sm:dark:bg-ocean-910">
    <Marquee label="Photos from chapter events" speed={90}>
      {images.map((src, i) => <img key={i} src={src} alt="" loading="lazy" className="mr-2.5 h-32 w-44 rounded-xl object-cover ring-1 ring-white/10 sm:mr-4 sm:h-52 sm:w-80 sm:rounded-3xl" />)}
    </Marquee>
  </section>
);

export default GallerySection;
