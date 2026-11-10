import '../App.css'
import DatabaseStatus from '../components/DatabaseStatus'
//import Marquee from "../components/Marquee";
import { Link } from "react-router-dom";

function Home() {
  return (
    <main>

      <section className="hero">
        <div className="hero-content">

          <p className="eyebrow">
            AN EDUCATIONAL ARCHIVE
          </p>

          <h1>
            Black history is
            <span> connected.</span>
          </h1>

          <p className="hero-description">
            Explore the relationships between historical events,
            people, policies, movements, and the issues that continue
            to shape society today.
          </p>

          <div className="hero-buttons">
            <Link to="/connections" className="button button-primary">
              Explore Connections
            </Link>

            <a href="/timeline" className="button button-secondary">
              View Timeline
            </a>
          </div>

        </div>
      </section>
      {/* Animated Information Marquee */}
      

      <DatabaseStatus />

      {/* Introduction */}
      <section className="intro" id="explore">

        <p className="section-label">
          EXPLORE THE STORY
        </p>

        <h2>
          History isn't a collection of
          <span> isolated events.</span>
        </h2>

        <p className="section-description">
          Black History Linked helps you explore how events,
          policies, people, and movements connect across time.
          Follow those connections to understand how the past
          relates to issues in the present.
        </p>

        <div className="explore-grid">

          <article className="explore-card">
            <div className="card-number">01</div>
            <h3>Historical Events</h3>
            <p>
              Explore important events and turning points throughout
              Black history.
            </p>
            <a href="#timeline">Explore events →</a>
          </article>

          <article className="explore-card">
            <div className="card-number">02</div>
            <h3>Modern Issues</h3>
            <p>
              Examine modern societal issues and the historical
              developments connected to them.
            </p>
            <Link to="/issues">Explore issues →</Link>
          </article>

          <article className="explore-card">
            <div className="card-number">03</div>
            <h3>Connections</h3>
            <p>
              Follow relationships between events, policies,
              movements, and modern issues.
            </p>
            <Link to="/connections">Explore connections →</Link>
          </article>

        </div>

      </section>

      {/* Connection Preview */}
      <section className="connection-section">

        <div className="connection-header">
          <p className="section-label">SEE THE CONNECTION</p>

          <h2>
            Follow the path from
            <span> history to today.</span>
          </h2>
        </div>

        <div className="connection-path">

          <div className="connection-node">
            <span>1865</span>
            <strong>Reconstruction</strong>
          </div>

          <div className="connection-line"></div>

          <div className="connection-node">
            <span>1877+</span>
            <strong>Jim Crow</strong>
          </div>

          <div className="connection-line"></div>

          <div className="connection-node">
            <span>1930s+</span>
            <strong>Redlining</strong>
          </div>

          <div className="connection-line"></div>

          <div className="connection-node">
            <span>Today</span>
            <strong>Racial Wealth Inequality</strong>
          </div>

        </div>

        <p className="connection-note">
          Explore the documented relationships between these
          developments and the factors that connect them.
        </p>

      </section>

      {/* Timeline Preview */}
      <section className="timeline-preview" id="timeline">

        <div>
          <p className="section-label">TIMELINE</p>

          <h2>
            Explore history
            <span> across time.</span>
          </h2>

          <p>
            Navigate through major events, movements, policies,
            and developments from 1865 to the present.
          </p>

          <a href="/timeline" className="text-link">
            Explore the timeline →
          </a>
        </div>

        <div className="timeline-years">
          <span>1865</span>
          <span>1900</span>
          <span>1950</span>
          <span>2000</span>
          <span>Today</span>
        </div>

      </section>

    </main>
  )
}

export default Home