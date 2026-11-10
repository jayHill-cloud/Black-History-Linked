/*import "./Marquee.css";

const messages = [
  "THE PAST SHAPES THE PRESENT",
  "EXPLORE HISTORICAL CONNECTIONS",
  "SIX HISTORICAL PATHWAYS",
  "FOLLOW THE EVIDENCE",
  "HISTORY IS CONNECTED",
];

function MarqueeItems() {
  return (
    <div className="marquee-items">
      {messages.map((message, index) => (
        <span className="marquee-item" key={index}>
          <span className="marquee-text">{message}</span>
          <span className="marquee-symbol" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    <div
      className="marquee"
      role="region"
      aria-label="Black History Linked highlights"
    >
      <div className="marquee-track">
        <MarqueeItems />

        <div aria-hidden="true">
          <MarqueeItems />
        </div>
      </div>
    </div>
  );
}
*/