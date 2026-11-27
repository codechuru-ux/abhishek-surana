import Reveal from "./Reveal";
import { ICONS } from "./icons";
import { FOCUS } from "../../data/journey";

export default function Focus() {
  return (
    <section
      id="focus"
      aria-labelledby="focus-title"
      className="mx-auto mt-20 scroll-mt-20 max-w-page px-4 sm:px-6 md:mt-28"
    >
      <Reveal from="blur">
        <p className="eyebrow">What drives the work</p>
        <h2 id="focus-title" className="mt-2 text-4xl sm:text-5xl">
          Four priorities
        </h2>
      </Reveal>
      <ul className="mt-9 grid gap-4 md:grid-cols-2">
        {FOCUS.map(({ icon, title, text, image }, i) => {
          const Icon = ICONS[icon];
          return (
            <Reveal as="li" key={title} from="wipe" delay={(i % 2) * 130}>
              <div data-fx="5" className="deep-band about-focus group">
                {image ? (
                  <>
                    <img src={image} alt="" loading="lazy" className="about-focus-photo" />
                    <span aria-hidden="true" className="about-focus-shade" />
                  </>
                ) : (
                  <Icon aria-hidden="true" size={230} strokeWidth={0.8} className="about-focus-art" />
                )}
                <div className="relative">
                  <span className="about-icon about-icon-solid">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-2xl text-white sm:text-3xl">{title}</h3>
                  <p className="mt-2 max-w-md text-white/75">{text}</p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
