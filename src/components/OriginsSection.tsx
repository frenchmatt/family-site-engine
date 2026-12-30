import { publicSourceUrl } from "../data";
import { originBranchIds, visibleOrigins } from "../origins";
import type { SiteConfig } from "../types";
import { BranchPills } from "./BranchPills";

export function OriginsSection({ site }: { site: SiteConfig }) {
  const origins = visibleOrigins(site);
  if (!origins.length) return null;

  return (
    <section id="origins" className="section">
      <div className="section-head">
        <h2>Where we came from</h2>
        <p>Family lines and the places they came from.</p>
      </div>
      <div className="origin-grid">
        {origins.map((origin) => (
          <article key={`${origin.name}-${origin.place}`} className="origin-card">
            <div className="origin-head">
              <BranchPills branchIds={originBranchIds(origin)} hideWhenEmpty />
              <p className={`conf conf-${origin.conf.toLowerCase()}`}>{origin.conf}</p>
            </div>
            <h3>{origin.name}</h3>
            <p className="origin-place">{origin.place}</p>
            {origin.note ? <p>{origin.note}</p> : null}
            {origin.sources?.length ? (
              <div className="story-sources">
                <h4>Sources</h4>
                <ul>
                  {origin.sources.map((source) => {
                    const href = source.url ? publicSourceUrl(source.url) : "";
                    return (
                      <li key={source.label}>
                        {href ? (
                          <a href={href} rel="noreferrer">
                            {source.label}
                          </a>
                        ) : (
                          source.label
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
