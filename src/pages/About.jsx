import { UserRound } from "lucide-react";
import { useRef } from "react";
import Seo from "../components/ui/Seo";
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
import { useDistricts } from "../lib/shared";
import { PHOTO, PROFILE } from "../lib/siteProfile";
import "../components/about/about.css";

/* The biography is fixed copy (lib/siteProfile.js, data/journey.js); the postings come from GET /districts. */
export default function About() {
  const root = useRef(null);
  usePointerFx(root);
  const { data } = useDistricts();
  const districts = data || [];

  const sections = [
    { id: "journey", label: "Journey" },
    { id: "recognition", label: "Recognition" },
    districts.length > 0 && { id: "in-service", label: "In service" },
    { id: "focus", label: "Focus" },
  ].filter(Boolean);

  return (
    <div ref={root} className="about">
      <Seo title="About" description={PROFILE.shortBio} image={PHOTO} path="/about" type="profile" />
      <AboutHero />
      <Facts />
      <PageNav title="About" icon={UserRound} label="On this page" items={sections} className="mt-12 md:mt-16" />
      <Ribbon />
      <Statement />
      <Timeline />
      <Awards />
      {districts.length > 0 && <ServiceLine districts={districts} />}
      <Focus />
      <MoreAbout />
    </div>
  );
}
