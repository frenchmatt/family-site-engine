import { families, familyOfPerson, people, peopleById } from "../data";
import { photoSrc, publicPhotoUrl } from "../photos";

interface FacesSectionProps {
  onPick: (id: string) => void;
}

export function FacesSection({ onPick }: FacesSectionProps) {
  const groups = families
    .map((family) => ({
      family,
      people: people.filter((person) => person.photo && familyOfPerson(person.id)?.id === family.id),
    }))
    .filter((group) => group.people.length > 0);

  return (
    <section id="faces" className="section">
      <div className="section-head">
        <h2>Faces & places</h2>
        <p>Portraits and grave markers for people on the tree. Each photo opens that person's card.</p>
      </div>
      {groups.map((group) => (
        <div key={group.family.id} className="face-group">
          <h3>{group.family.label}</h3>
          <div className="face-grid">
            {group.people.map((person) => {
              const photo = person.photo!;
              const source = publicPhotoUrl(photo.sourceUrl);
              return (
                <article key={person.id} className="face-card">
                  <button type="button" className="face-open" onClick={() => onPick(person.id)}>
                    <img
                      src={photoSrc(photo)}
                      alt={photo.caption}
                      loading="lazy"
                      decoding="async"
                      width={400}
                      height={300}
                    />
                    <span>{peopleById.get(person.id)?.name ?? person.name}</span>
                    <small>{photo.kind === "portrait" ? "Portrait" : "Headstone"}</small>
                  </button>
                  <p>{photo.caption}</p>
                  <p className="face-credit">{photo.credit}</p>
                  {source ? (
                    <a href={source} rel="noreferrer">
                      Source
                    </a>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
