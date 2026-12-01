import { Link } from "react-router-dom";
import "./About.css";

export default function About() {
  return (
    <main className="about-page">
      <header className="about-hero">
        <p className="about-eyebrow">THE PURPOSE BEHIND THE PROJECT</p>
        <h1>About <em>Black History Linked.</em></h1>
        <p className="about-lead">
          History doesn't happen in isolation. Black History Linked is my way
          of helping people see how the past continues to shape the world we live in.
        </p>
      </header>

      <div className="about-layout">
        <div className="about-story">
          <section aria-labelledby="about-why">
            <p className="about-section-label">01 / THE IDEA</p>
            <h2 id="about-why">Why I chose this project</h2>
            <p>
              I've always believed that understanding Black history means looking
              beyond individual dates and events. The history is often presented
              as separate moments, but the effects of those moments are connected
              to policies, institutions, opportunities, and inequalities we still
              see today.
            </p>
            <p>
              I wanted to create something that made those relationships easier
              to explore. Black History Linked began as my senior project, but
              the question behind it is much bigger: how do we help people
              understand not just what happened, but why it still matters?
            </p>
          </section>

          <section aria-labelledby="about-goals">
            <p className="about-section-label">02 / THE GOAL</p>
            <h2 id="about-goals">What I hope to accomplish</h2>
            <p>
              My goal is to make Black history more connected, approachable, and
              meaningful for people who want to learn. Through the timeline,
              modern issues, and interactive Connections Graph, visitors can
              follow relationships across time instead of viewing each topic
              on its own.
            </p>
            <p>
              I also want this project to recognize the history of Black
              resistance, organizing, and institution-building—not only the
              history of oppression. Ultimately, I hope Black History Linked
              can grow beyond a class project into a resource strengthened by
              historians, educators, researchers, and the communities whose
              histories it explores.
            </p>
          </section>

          <section aria-labelledby="about-me">
            <p className="about-section-label">03 / THE PERSON BEHIND IT</p>
            <h2 id="about-me">A little about me</h2>
            <p>
              I'm Juan Hill, an Information Technology student at the University
              of South Alabama concentrating in Web Development. I'm especially
              interested in UX/UI design and front-end development, and I enjoy
              building websites that are both useful and thoughtful about the
              people who use them.
            </p>
            <p>
              I built Black History Linked to bring those technical and design
              interests together with a subject that matters to me. This project
              has pushed me to think about research, accessibility, and how to
              communicate complex information responsibly—not just how to write code.
            </p>
          </section>

          <section aria-labelledby="about-responsibility">
            <p className="about-section-label">04 / RESEARCH &amp; RESPONSIBILITY</p>
            <h2 id="about-responsibility">Building with transparency</h2>
            <p>
              I currently select and organize the site's historical content and
              thematic pathways, drawing on cited research where available. That
              does not mean every interpretation has been independently reviewed
              by a historian. The site identifies the sources connected to
              entries and offers a way for visitors to suggest corrections or
              additional research.
            </p>
            <p>
              Credibility is something I want to keep improving. I believe
              transparency about sources, interpretations, and review is an
              important part of making this a resource people can trust.
            </p>
          </section>
        </div>

        <aside className="about-aside" aria-label="Explore Black History Linked">
          <div className="about-aside-card">
            <p className="about-section-label">EXPLORE THE WEBSITE</p>
            <h2>Start connecting the dots.</h2>
            <Link to="/timeline">Historical Timeline <span aria-hidden="true">→</span></Link>
            <Link to="/issues">Modern Issues <span aria-hidden="true">→</span></Link>
            <Link to="/connections">Connections Graph <span aria-hidden="true">→</span></Link>
          </div>
          <div className="about-aside-card">
            <p className="about-section-label">RESEARCH &amp; CONTRIBUTIONS</p>
            <h2>Help strengthen the project.</h2>
            <p>See how content is researched, or suggest a source or correction.</p>
            <Link to="/research-methodology">Research &amp; Methodology <span aria-hidden="true">→</span></Link>
            <Link to="/contribute">Contribute research <span aria-hidden="true">→</span></Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
