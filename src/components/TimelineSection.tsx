import { useEffect, useMemo, useState } from "react";
import { dataUrl, families, familyLabel, people } from "../data";
import { sortEvents, timelinePhotoFile, timelineThumbPath } from "../timeline";
import type { FamilyEvent } from "../types";
import { FilterBar } from "./FilterBar";

function colorFor(branch: string) {
  return families.find((family) => family.id === branch)?.color ?? "#8a7358";
}

const PREVIEW = 4;

export function TimelineSection({
  events,
  filter,
  onFilter,
}: {
  events: FamilyEvent[];
  filter: string;
  onFilter: (filter: string) => void;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setExpanded({});
  }, [filter]);

  const groups = useMemo(() => {
    const branches = filter === "all" ? families.map((family) => family.id) : [filter];
    return branches.map((branch) => ({
      branch,
      events: sortEvents(events.filter((event) => event.branch === branch)),
    }));
  }, [events, filter]);

  return (
    <section id="timeline" className="section">
      <div className="section-head">
        <h2>Timeline</h2>
        <p>Births, arrivals, marriages, records, and deaths, colored by branch.</p>
      </div>
      <FilterBar filter={filter} onFilter={onFilter} />
      <div className="timeline-groups">
        {groups.map((group) => {
          const open = Boolean(expanded[group.branch]);
          const visible = open ? group.events : group.events.slice(0, PREVIEW);
          const hidden = group.events.length - visible.length;
          return (
            <section key={group.branch} className="timeline-group" aria-labelledby={`timeline-${group.branch}`}>
              <h3 id={`timeline-${group.branch}`}>{familyLabel(group.branch)}</h3>
              <ol className="timeline">
                {visible.map((event, index) => {
                  const photo = timelinePhotoFile(event, people);
                  return (
                    <li
                      key={`${event.when}-${event.text}-${index}`}
                      className={photo ? "event event-photo" : "event"}
                      style={{ borderLeftColor: colorFor(event.branch) }}
                    >
                      <p className="when">{event.when}</p>
                      <div>
                        <p className="kind">
                          {familyLabel(event.branch)} · {event.kind}
                        </p>
                        <p>{event.text}</p>
                      </div>
                      {photo ? (
                        <img
                          className="event-thumb"
                          src={dataUrl(timelineThumbPath(photo))}
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                      ) : null}
                    </li>
                  );
                })}
              </ol>
              {group.events.length > PREVIEW ? (
                <button
                  type="button"
                  className="text-btn"
                  aria-expanded={open}
                  onClick={() =>
                    setExpanded((current) => ({ ...current, [group.branch]: !current[group.branch] }))
                  }
                >
                  {open ? "Show fewer" : `Show more (${hidden})`}
                </button>
              ) : null}
            </section>
          );
        })}
      </div>
    </section>
  );
}
