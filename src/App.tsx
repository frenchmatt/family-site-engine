import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { docKind } from "./doc-view";
import { BranchPills } from "./components/BranchPills";
import { DocImage } from "./components/DocImage";
import { DocViewer } from "./components/DocViewer";
import { FacesSection } from "./components/FacesSection";
import { OriginsSection } from "./components/OriginsSection";
import { PersonPanel } from "./components/PersonPanel";
import { TreeSection } from "./components/TreeSection";
import { TimelineSection } from "./components/TimelineSection";
import { hasOrigins } from "./origins";
import {
  dataUrl,
  docImage,
  docLabel,
  events,
  familyLabel,
  mysteries,
  people,
  peopleById,
  publicSourceUrl,
  site,
  stories,
  treasures,
} from "./data";

const MapSection = lazy(() =>
  import("./components/MapSection").then((mod) => ({ default: mod.MapSection })),
);

const NAV = [
  ["origins", "Origins"],
  ["stories", "Stories"],
  ["tree", "Tree"],
  ["map", "Map"],
  ["timeline", "Timeline"],
  ["faces", "Faces"],
  ["treasures", "Treasures"],
  ["mystery", "Still a mystery"],
] as const;

interface OpenDoc {
  title: string;
  src: string;
}

export default function App() {
  const [personId, setPersonId] = useState<string | null>(null);
  const [viewer, setViewer] = useState<OpenDoc | null>(null);
  const [mapFilter, setMapFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [mapReady, setMapReady] = useState(false);
  const documentCount = useMemo(() => {
    const files = new Set<string>();
    for (const story of stories) if (story.image) files.add(story.image);
    for (const treasure of treasures) files.add(treasure.file);
    return files.size;
  }, []);

  useEffect(() => {
    document.title = site.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", site.description);
  }, []);

  useEffect(() => {
    const node = document.getElementById("map");
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setMapReady(true);
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const person = personId ? peopleById.get(personId) : undefined;
  const showOrigins = hasOrigins(site);
  const nav = NAV.filter(([id]) => id !== "origins" || showOrigins);
  const skipHref = showOrigins ? "#origins" : "#stories";
  const skipLabel = showOrigins ? "Skip to origins" : "Skip to stories";

  return (
    <>
      <a className="skip" href={skipHref}>
        {skipLabel}
      </a>
      <header className="hero" id="top">
        <p className="eyebrow">{site.eyebrow}</p>
        <h1>{site.title}</h1>
        <p className="subtitle">{site.subtitle}</p>
        <p className="counts">
          <span>{people.length} people</span>
          <span>{stories.length} stories</span>
          <span>{documentCount} documents</span>
        </p>
      </header>

      <nav className="sticky-nav" aria-label="Sections">
        {nav.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            {label}
          </a>
        ))}
      </nav>

      <main>
        <OriginsSection site={site} />

        <section id="stories" className="section">
          <div className="section-head">
            <h2>Stories</h2>
            <p>Family stories, with the records and memories behind them.</p>
          </div>
          <div className="story-grid">
            {stories.map((story) => (
              <article key={story.id} className="story-card">
                <BranchPills branchIds={story.branches} />
                <h3>{story.title}</h3>
                {story.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                ))}
                {story.image ? (
                  <button
                    type="button"
                    className="doc-open"
                    onClick={() => setViewer({ title: story.title, src: dataUrl(story.image!) })}
                  >
                    {docKind(story.image) === "image" ? <DocImage src={dataUrl(story.image)} alt="" /> : <span className="doc-kind">{docKind(story.image)}</span>}
                    <span>{story.imageCaption}</span>
                  </button>
                ) : null}
                {story.sources.length ? (
                  <div className="story-sources">
                    <h4>Sources</h4>
                    <ul>
                      {story.sources.map((source) => {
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

        <TreeSection onPick={setPersonId} />

        <div id="map">
          {mapReady ? (
            <Suspense fallback={<section className="section"><p>Loading the map…</p></section>}>
              <MapSection filter={mapFilter} onFilter={setMapFilter} />
            </Suspense>
          ) : (
            <section className="section">
              <div className="section-head">
                <h2>Migration map</h2>
                <p>The map loads as you reach this section.</p>
              </div>
            </section>
          )}
        </div>

        <TimelineSection events={events} filter={timeFilter} onFilter={setTimeFilter} />

        <FacesSection onPick={setPersonId} />

        <section id="treasures" className="section">
          <div className="section-head">
            <h2>Treasures</h2>
            <p>Documents from the family archive.</p>
          </div>
          <div className="treasure-grid">
            {treasures.map((item) => (
              <button
                key={item.file}
                type="button"
                className="treasure"
                onClick={() => setViewer({ title: item.title, src: dataUrl(item.file) })}
              >
                {docKind(item.file) === "image" ? <DocImage src={dataUrl(item.file)} alt="" /> : <span className="doc-kind">{docKind(item.file)}</span>}
                <span>{item.title}</span>
                <small>
                  {item.year} · {familyLabel(item.branch)}
                </small>
                <em>{item.caption}</em>
              </button>
            ))}
          </div>
        </section>

        <section id="mystery" className="section">
          <div className="section-head">
            <h2>Still a mystery</h2>
            <p>{mysteries.intro}</p>
          </div>
          <ul className="asks">
            {mysteries.asks.map((ask) => (
              <li key={ask.question}>
                <p>
                  <strong>{ask.question}</strong> {ask.detail}
                </p>
              </li>
            ))}
          </ul>
          {mysteries.note ? <p className="mystery-note">{mysteries.note}</p> : null}
        </section>
      </main>

      <footer className="footer">
        <p>{site.footer}</p>
        <ul className="legend">
          <li>
            <i className="swatch confirmed" /> Confirmed
          </li>
          <li>
            <i className="swatch likely" /> Likely
          </li>
          <li>
            <i className="swatch lead" /> Lead
          </li>
        </ul>
      </footer>

      {person ? (
        <div className="panel-layer">
          <button type="button" className="scrim" aria-label="Close person details" onClick={() => setPersonId(null)} />
          <PersonPanel
            person={person}
            onClose={() => setPersonId(null)}
            onPick={setPersonId}
            onOpenDoc={(docId) => {
              const src = docImage(docId);
              if (src) setViewer({ title: docLabel(docId), src });
            }}
          />
        </div>
      ) : null}

      {viewer ? <DocViewer title={viewer.title} src={viewer.src} onClose={() => setViewer(null)} /> : null}
    </>
  );
}
