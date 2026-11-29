import { Link } from "react-router-dom";
import "./ResearchMethodology.css";

export default function ResearchMethodology() {
  return (
    <main className="methodology-page">
      <header className="methodology-hero">
        <p className="methodology-eyebrow">THE RESEARCH BEHIND THE CONNECTIONS</p>
        <h1>Research <em>&amp; Methodology.</em></h1>
        <p>
          Black History Linked explores how historical events, institutions, and
          movements help explain issues in the present. This page explains what
          our sources support, where interpretation begins, and how review is
          represented across the site.
        </p>
      </header>

      <div className="methodology-layout">
        <div className="methodology-main">
          <section aria-labelledby="research-current">
            <p className="methodology-section-label">01 / CURRENT EDITORIAL STATUS</p>
            <h2 id="research-current">Who selects the history?</h2>
            <p>
              This project was created and its historical content selected and
              organized by its student developer. Historical events, thematic
              pathways, and connections are currently editorial choices made
              by the project creator, informed by linked research where available.
            </p>
            <p>
              Black History Linked does <strong>not</strong> currently present
              these choices as having been approved by a panel of historians.
              Independent expert reviews will only be credited when a review
              has actually occurred and its scope can be documented.
            </p>
          </section>

          <section aria-labelledby="research-differences">
            <p className="methodology-section-label">02 / WHAT THE SITE SHOWS</p>
            <h2 id="research-differences">Facts, pathways, and interpretations</h2>
            <div className="methodology-types">
              <article>
                <h3>Historical events</h3>
                <p>
                  Entries summarize people, policies, and developments in the
                  historical record. Where sources have been attached to an
                  event, they are listed on its detail page.
                </p>
              </article>
              <article>
                <h3>Historical pathways</h3>
                <p>
                  Pathways are a thematic framework created for this website
                  to help visitors navigate related developments. They are
                  not an official classification established by a historical
                  association, and an event can belong to more than one pathway.
                </p>
              </article>
              <article>
                <h3>Historical connections</h3>
                <p>
                  A line between two topics is a proposed interpretive
                  relationship. Connections are meant to explain continuity,
                  influence, or shared historical context, not automatically
                  prove that one event caused another. Evidence should be
                  evaluated for each relationship separately.
                </p>
              </article>
            </div>
          </section>

          <section aria-labelledby="research-sources">
            <p className="methodology-section-label">03 / SOURCE DOCUMENTATION</p>
            <h2 id="research-sources">How to evaluate the evidence</h2>
            <p>
              The project's research standard is to favor primary documents,
              peer-reviewed scholarship, work by professional historians,
              reputable museums and archives, and other traceable publications.
              These are editorial goals, not a claim that every current entry
              has met every standard.
            </p>
            <p>
              Sources linked to an event support the event entry; sources
              linked to a modern issue support that issue; and sources attached
              to a connection relate to that <em>specific relationship</em>.
              A source appearing in one place should not be assumed to prove
              every other claim on the site.
            </p>
            <p>
              When you see “Sources linked,” it reports the number of citation
              records attached in the database. It does not evaluate their
              quality or indicate that an outside historian has reviewed them.
              A missing source should be treated as a documentation gap.
            </p>
          </section>

          <section aria-labelledby="research-review">
            <p className="methodology-section-label">04 / INDEPENDENT REVIEW</p>
            <h2 id="research-review">What “not recorded” means</h2>
            <p>
              The current website does not maintain a formal record of expert
              review. Every “Independent expert review: Not recorded” label
              indicates that independent review has not been documented by
              this project; it is not a claim that nobody has ever discussed
              the subject with a historian.
            </p>
            <p>
              A future review process should identify the reviewer's relevant
              expertise, which specific entry or connection they examined,
              the review date, and what was reviewed. The site should never
              label content as expert-reviewed based only on source citations
              or an unverified contributor profile.
            </p>
          </section>

          <section aria-labelledby="research-updates">
            <p className="methodology-section-label">05 / CORRECTIONS &amp; COLLABORATION</p>
            <h2 id="research-updates">An evolving research project</h2>
            <p>
              Historical interpretations can change as new sources emerge
              or earlier interpretations are reconsidered. A moderated
              research-submission and corrections process is now available.
              Visitors may propose sources, corrections, and relationships.
              Suggestions enter a private editorial queue and do not change
              public historical records automatically.
            </p>
            <p>
              An accepted submission means it has been selected for editorial
              follow-up, not independently verified by a historian. Visitors
              can also inspect sources attached to individual entries and
              compare explanations with the underlying scholarship.
            </p>
          </section>
        </div>

        <aside className="methodology-aside" aria-label="Research resources and next steps">
          <div className="methodology-aside-card">
            <p className="methodology-section-label">EXPLORE THE EVIDENCE</p>
            <h2>See research in context.</h2>
            <p>Open an event, modern issue, or relationship to see which sources are actually linked.</p>
            <Link to="/timeline">Historical Timeline <span aria-hidden="true">→</span></Link>
            <Link to="/issues">Modern Issues <span aria-hidden="true">→</span></Link>
            <Link to="/connections">Connections Graph <span aria-hidden="true">→</span></Link>
          </div>
          <div className="methodology-aside-card">
            <p className="methodology-section-label">CONTRIBUTE TO THE RESEARCH</p>
            <h2>Suggest an improvement</h2>
            <p>Share a source, correction, or historical relationship for private editorial review.</p>
            <Link to="/contribute">Contribute research or suggest a correction <span aria-hidden="true">→</span></Link>
          </div>
          <div className="methodology-aside-card methodology-aside-card--references">
            <p className="methodology-section-label">PROFESSIONAL GUIDANCE</p>
            <h2>Standards we look to</h2>
            <p>These external examples inform our goals. Listing them does not imply their endorsement or review of this website.</p>
            <a href="https://www.historians.org/resource/statement-on-standards-of-professional-conduct/" target="_blank" rel="noopener noreferrer">American Historical Association — Professional Conduct <span aria-hidden="true">↗</span></a>
            <a href="https://www.mnhs.org/mnopedia/editorial-policy" target="_blank" rel="noopener noreferrer">MNopedia — Editorial Policy <span aria-hidden="true">↗</span></a>
          </div>
        </aside>
      </div>
    </main>
  );
}
