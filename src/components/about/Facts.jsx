import Reveal from "./Reveal";
import CountUp from "./CountUp";
import { ICONS } from "./icons";
import { FACTS } from "../../data/journey";

export default function Facts() {
  return (
    <ul
      aria-label="At a glance"
      className="mx-auto mt-20 grid max-w-page grid-cols-2 gap-3 px-4 sm:px-6 md:mt-24 lg:grid-cols-4"
    >
      {FACTS.map(({ icon, value, label, count }, i) => {
        const Icon = ICONS[icon];
        return (
          <Reveal as="li" key={label} from="zoom" delay={i * 110}>
            <div data-fx="10" className="about-card about-glow h-full p-4 sm:p-6">
              <span className="about-icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <p className="mt-4 font-serif text-2xl font-bold leading-tight sm:text-3xl">
                {count ? <CountUp {...count} /> : value}
              </p>
              <p className="mt-1 text-sm text-slate">{label}</p>
            </div>
          </Reveal>
        );
      })}
    </ul>
  );
}
