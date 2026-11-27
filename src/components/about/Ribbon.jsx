import { Sparkle } from "lucide-react";
import { RIBBON } from "../../data/journey";

/* An endless gold ribbon of milestones. Decorative: every item is also in the timeline. */
export default function Ribbon() {
  const items = [...RIBBON, ...RIBBON];
  return (
    <div aria-hidden="true" className="about-ribbon mt-16 md:mt-24">
      <div className="about-ribbon-track">
        {items.map((item, i) => (
          <span key={i} className="about-ribbon-item">
            <Sparkle size={16} /> {item}
          </span>
        ))}
      </div>
    </div>
  );
}
