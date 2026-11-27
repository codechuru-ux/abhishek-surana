import { Award, Medal, Trophy } from "lucide-react";
import Reveal from "./Reveal";
import { AWARDS } from "../../data/journey";

const ICONS = [Trophy, Medal, Award];

/* Honours: the admin's list when there is one, otherwise the published ones. */
export default function Awards({ awards }) {
  const list = awards?.length ? awards : AWARDS;
  return (
    <section
      id="recognition"
      aria-labelledby="awards-title"
      className="mt-20 scroll-mt-20 px-3 sm:px-6 md:mt-28"
    >
      <div className="deep-band about-awards mx-auto max-w-page overflow-hidden rounded-[2rem] px-5 py-14 sm:px-10 md:py-20">
        <span aria-hidden="true" className="about-rays" />
        <Reveal from="zoom" className="relative mx-auto w-fit">
          <span className="about-trophy">
            <Trophy size={44} strokeWidth={1.6} aria-hidden="true" />
          </span>
        </Reveal>
        <Reveal from="blur" className="relative mt-6 text-center">
          <p className="eyebrow gold-shimmer">Recognition</p>
          <h2 id="awards-title" className="mt-2 text-4xl text-white sm:text-5xl">
            Awards &amp; honours
          </h2>
        </Reveal>
        <ul className="relative mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2">
          {list.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Reveal as="li" key={`${item.title}-${i}`} from="rise3d" delay={i * 140}>
                <div data-fx="8" className="about-award">
                  <span className="about-award-icon">
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <div>
                    {item.year && <p className="about-award-year">{item.year}</p>}
                    <h3 className="text-xl text-white sm:text-2xl">{item.title}</h3>
                    {(item.givenBy || item.note) && (
                      <p className="mt-1 text-sm text-on-deep/70">
                        {[item.givenBy, item.note].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
