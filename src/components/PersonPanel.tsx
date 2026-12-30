import { docImage, docLabel, familyOf, parentsOf, peopleById, yearsOf } from "../data";
import { photoSrc, publicPhotoUrl } from "../photos";
import type { Person } from "../types";

interface PersonPanelProps {
  person: Person;
  onClose: () => void;
  onPick: (id: string) => void;
  onOpenDoc: (docId: string) => void;
}

export function PersonPanel({ person, onClose, onPick, onOpenDoc }: PersonPanelProps) {
  const parents = parentsOf(person.id)
    .map((id) => peopleById.get(id))
    .filter((item): item is Person => Boolean(item));
  const family = familyOf(person.id)
    .map((id) => peopleById.get(id))
    .filter((item): item is Person => Boolean(item));
  const years = yearsOf(person);
  const photo = person.photo;
  const source = photo ? publicPhotoUrl(photo.sourceUrl) : "";

  return (
    <aside className="panel" role="dialog" aria-modal="true" aria-labelledby="person-name">
      <div className="panel-head">
        <div>
          <p className={`conf conf-${person.conf.toLowerCase()}`}>{person.conf}</p>
          <h2 id="person-name">{person.name}</h2>
          <p className="muted">{person.relation}</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose}>
          Close
        </button>
      </div>

      {photo ? (
        <figure className="person-photo">
          <img
            src={photoSrc(photo)}
            alt={photo.caption}
            loading="lazy"
            decoding="async"
          />
          <figcaption>
            <p>{photo.caption}</p>
            <p className="face-credit">{photo.credit}</p>
            {source ? (
              <a href={source} rel="noreferrer">
                Source
              </a>
            ) : null}
          </figcaption>
        </figure>
      ) : null}

      <dl className="facts">
        {years ? (
          <>
            <dt>Years</dt>
            <dd>{years}</dd>
          </>
        ) : null}
        {!person.living && person.born ? (
          <>
            <dt>Born</dt>
            <dd>
              {person.born}
              {person.birthPlace ? ` · ${person.birthPlace}` : ""}
            </dd>
          </>
        ) : null}
        {!person.living && person.died ? (
          <>
            <dt>Died</dt>
            <dd>
              {person.died}
              {person.deathPlace ? ` · ${person.deathPlace}` : ""}
            </dd>
          </>
        ) : null}
        {!person.living && person.places ? (
          <>
            <dt>Places</dt>
            <dd>{person.places}</dd>
          </>
        ) : null}
        {person.spouse ? (
          <>
            <dt>Spouse</dt>
            <dd>{person.spouse}</dd>
          </>
        ) : null}
        <dt>Branch</dt>
        <dd>{person.branchLabel}</dd>
        {person.sources?.length ? (
          <>
            <dt>Source</dt>
            <dd>
              {person.sources.map((source, index) => {
                const match = source.match(/https:\/\/[^\s]+/);
                return (
                  <span key={source}>
                    {index ? "; " : ""}
                    {match ? (
                      <>
                        {source.slice(0, match.index)}
                        <a href={match[0]} rel="noreferrer">
                          {match[0]}
                        </a>
                        {source.slice((match.index ?? 0) + match[0].length)}
                      </>
                    ) : (
                      source
                    )}
                  </span>
                );
              })}
            </dd>
          </>
        ) : null}
      </dl>

      {parents.length ? (
        <section>
          <h3>Parents</h3>
          <div className="chip-row">
            {parents.map((parent) => (
              <button key={parent.id} type="button" className="chip" onClick={() => onPick(parent.id)}>
                {parent.short}
              </button>
            ))}
          </div>
        </section>
      ) : person.parents ? (
        <section>
          <h3>Parents</h3>
          <p>{person.parents}</p>
        </section>
      ) : null}

      {person.story ? (
        <section>
          <h3>Story</h3>
          <p>{person.story}</p>
        </section>
      ) : null}

      {person.note ? <p className="note">{person.note}</p> : null}

      {family.length ? (
        <section>
          <h3>Family</h3>
          <div className="chip-row">
            {family.map((relative) => (
              <button key={relative.id} type="button" className="chip" onClick={() => onPick(relative.id)}>
                {relative.short}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h3>Documents</h3>
        {person.docs?.length ? (
          <ul className="doc-list">
            {person.docs.map((docId) => (
              <li key={docId}>
                {docImage(docId) ? (
                  <button type="button" onClick={() => onOpenDoc(docId)}>
                    {docLabel(docId)}
                  </button>
                ) : (
                  docLabel(docId)
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No document is listed for this person.</p>
        )}
      </section>
    </aside>
  );
}
