import { TONES } from "@/lib/tones";

/** 背景样张：每格是一张缩小页，点开就是带这个底色的完整页面。 */
export default function ToneShowcase({ sampleSlug }: { sampleSlug: string }) {
  return (
    <div className="tone-gallery">
      {TONES.map((tone) => (
        <a
          key={tone.key}
          className="tone-tile"
          href={`/${sampleSlug}?preview=1&tone=${tone.key}`}
          target="_blank"
          rel="noreferrer noopener"
        >
          <div className="tone-page" data-tone={tone.key}>
            <div className="tone-page-top">
              <span className="tone-page-dot" />
              <span className="tone-page-line" />
            </div>
            <div className="tone-page-name" />
            <div className="tone-page-bio" />
            <div className="tone-page-btn" />
            <div className="tone-page-btn tone-page-btn--short" />
          </div>
          <div className="tone-tile-meta">
            <span className="tone-tile-name">{tone.label}</span>
            <span className="tone-tile-note">{tone.note}</span>
          </div>
        </a>
      ))}
    </div>
  );
}
