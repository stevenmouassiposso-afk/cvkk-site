import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  GraduationCap,
  Landmark,
  Leaf,
  ShieldCheck,
  Sun,
  Trees,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { priorities } from "@/lib/site-content";
import forest from "@/assets/forest.webp.asset.json";

export function PageCover({
  eyebrow,
  title,
  accent,
  description,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description: string;
}) {
  return (
    <section className="page-cover">
      <div className="wrap">
        <div className="eyebrow">{eyebrow}</div>
        <h1>
          {title}
          {accent && (
            <>
              <br />
              <em>{accent}</em>
            </>
          )}
        </h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
export { PrioritiesSection as Priorities } from "./institutional-sections";
export function Results() {
  return null;
}
export function Climate() {
  return null;
}
export function InvestorCall() {
  return (
    <section className="section cta-section">
      <div className="wrap">
        <h2>Investir dans l’économie verte</h2>
        <div className="hero-actions">
          <Button asChild variant="hero">
            <Link to="/participer" hash="investisseurs">
              Découvrir les opportunités <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
