import { Link } from "react-router-dom";
import "./ResearchStatus.css";

/**
 * Editorial transparency, not a certification.
 * Linked citations and outside expert review are deliberately separate.
 * No review data is yet tracked in the database, so never label an entry "reviewed".
 */
export default function ResearchStatus({ sources, subject = "entry", compact = false }) {
  const count = Array.isArray(sources) ? sources.length : 0;
  const Heading = compact ? "h4" : "h2";

  return (
    <section className={`research-status${compact ? " research-status--compact" : ""}`} aria-label={`Research transparency for this ${subject}`}>
      <p className="research-status__eyebrow">RESEARCH TRANSPARENCY</p>
      <Heading>Research &amp; review status</Heading>
      <dl className="research-status__facts">
        <div>
          <dt>Sources linked</dt>
          <dd>
            {count === 0 ? "None currently attached" : `${count} ${count === 1 ? "source" : "sources"} attached`}
          </dd>
        </div>
        <div>
          <dt>Independent expert review</dt>
          <dd>Not recorded</dd>
        </div>
      </dl>
      <p className="research-status__note">
        Sources are selected and linked by the project editor. A citation does not
        mean this {subject} has been independently verified or endorsed.
      </p>
      <Link to="/research-methodology" className="research-status__link">
        How our research is documented <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
