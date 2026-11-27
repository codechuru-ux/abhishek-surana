import { UserRound } from "lucide-react";
import { useRef } from "react";
import Seo from "../components/ui/Seo";
import { PageSkeleton } from "../components/ui/States";
import { useSite } from "../components/layout/SiteContext";
import AboutHero from "../components/about/AboutHero";
import Facts from "../components/about/Facts";
import Statement from "../components/about/Statement";
import Timeline from "../components/about/Timeline";
import ServiceLine from "../components/about/ServiceLine";
import Focus from "../components/about/Focus";
import MoreAbout from "../components/about/MoreAbout";
import Ribbon from "../components/about/Ribbon";
import Awards from "../components/about/Awards";
import PageNav from "../components/layout/PageNav";
import usePointerFx from "../lib/usePointerFx";
import { standingPhoto } from "../lib/profile";
import { INTRO } from "../data/journey";
import "../components/about/about.css";

export default function About() {
  const site = useSite();
  const root = useRef(null);
  usePointerFx(root);
  if (!site) return <PageSkeleton />;
  const s = site.settings;
  const sections = [
    { id: "journey", label: "Journey" },
    { id: "recognition", label: "Recognition" },
    { id: "in-service", label: "In service" },
    { id: "focus", label: "Focus" },
    s.aboutContent && { id: "in-detail", label: "In detail" },
    s.education?.length > 0 && { id: "education", label: "Education" },
  ].filter(Boolean);

  return (
    <div ref={root} className="about">
      <Seo
        title="About"
        description={s.shortBio || INTRO}
        image={standingPhoto(s)}
        path="/about"
        type="profile"
      />
      <AboutHero site={site} />
      <Facts />
      <PageNav
        title="About"
        icon={UserRound}
        label="On this page"
        items={sections}
        className="mt-12 md:mt-16"
      />
      <Ribbon />
      <Statement />
      <Timeline />
      <Awards awards={s.awards} />
      <ServiceLine postings={site.postings} />
      <Focus />
      <MoreAbout site={site} />
    </div>
  );
}
