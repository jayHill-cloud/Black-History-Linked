import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <main className="home-page">
      <section className="hero" aria-labelledby="home-heading">
        <div className="hero-content">
          <p className="eyebrow">AN EDUCATIONAL ARCHIVE</p>

          <h1 id="home-heading">
            Black history is
            <span> connected.</span>
          </h1>

          <p className="hero-description">
            Explore the relationships between historical events, people,
            policies, movements, and the issues that continue to shape society
            today.
          </p>

          <div className="hero-buttons">
            <Link to="/connections" className="button button-primary">
              Explore Connections
            </Link>
            <Link to="/timeline" className="button button-secondary">
              View Timeline
            </Link>
          </div>
        </div>
      </section>

      <section className="intro" id="explore" aria-labelledby="explore-heading">
        <p className="section-label">EXPLORE THE STORY</p>

        <h2 id="explore-heading">
          History isn't a collection of
          <span> isolated events.</span>
        </h2>

        <p className="section-description">
          Black History Linked helps you explore how events, policies, people,
          and movements connect across time. Follow those connections to
          understand how the past relates to issues in the present.
        </p>

        <Link to="/about" className="about-project-link">
          Why I created Black History Linked <span aria-hidden="true">→</span>
        </Link>

        <div className="explore-grid">
          <article className="explore-card">
            <div className="card-number" aria-hidden="true">
              01
            </div>
            <h3>Historical Events</h3>
            <p>
              Explore important events and turning points throughout Black
              history.
            </p>
            <Link to="/timeline" className="explore-card-link">
              Explore events <span aria-hidden="true">→</span>
            </Link>
          </article>

          <article className="explore-card">
            <div className="card-number" aria-hidden="true">
              02
            </div>
            <h3>Modern Issues</h3>
            <p>
              Examine modern societal issues and the historical developments
              connected to them.
            </p>
            <Link to="/issues" className="explore-card-link">
              Explore issues <span aria-hidden="true">→</span>
            </Link>
          </article>

          <article className="explore-card">
            <div className="card-number" aria-hidden="true">
              03
            </div>
            <h3>Connections</h3>
            <p>
              Follow relationships between events, policies, movements, and
              modern issues.
            </p>
            <Link to="/connections" className="explore-card-link">
              Explore connections <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>

      <section
        className="connection-section"
        aria-labelledby="connection-heading"
      >
        <div className="connection-header">
          <p className="section-label">SEE THE CONNECTION</p>
          <h2 id="connection-heading">
            Follow the path from
            <span> history to today.</span>
          </h2>
        </div>

        <ol
          className="connection-path"
          aria-label="Example historical pathway from Reconstruction to racial wealth inequality"
          role="list"
        >
          <li className="connection-node">
            <span>1865</span>
            <strong>Reconstruction</strong>
          </li>
          <li className="connection-node">
            <span>1877+</span>
            <strong>Jim Crow</strong>
          </li>
          <li className="connection-node">
            <span>1930s+</span>
            <strong>Redlining</strong>
          </li>
          <li className="connection-node">
            <span>Today</span>
            <strong>Racial Wealth Inequality</strong>
          </li>
        </ol>

        <p className="connection-note">
          Explore the documented relationships between these developments and
          the factors that connect them.
        </p>
      </section>

      <section
        className="timeline-preview"
        id="timeline"
        aria-labelledby="timeline-preview-heading"
      >
        <div>
          <p className="section-label">TIMELINE</p>
          <h2 id="timeline-preview-heading">
            Explore history
            <span> across time.</span>
          </h2>
          <p>
            Navigate through major events, movements, policies, and developments
            throughout Black history.
          </p>
          <Link to="/timeline" className="text-link">
            Explore the timeline <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ol
          className="timeline-years"
          aria-label="Selected years in the timeline"
          role="list"
        >
          <li>1865</li>
          <li>1900</li>
          <li>1950</li>
          <li>2000</li>
          <li>Today</li>
        </ol>
      </section>
    </main>
  );
}

export default Home;
