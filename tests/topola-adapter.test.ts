import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { computeLayout, createFixedTextMeasurer } from "topola/core";
import { createModelGraph } from "topola/model";
import { createSimpleNodePlugin } from "topola/presets";
import { toJsonGedcomData } from "../src/tree/topola-data";
import type { Person, Union } from "../src/types";

describe("topola adapter", () => {
  it("renders every person from the adapter output without errors", () => {
    const data = JSON.parse(readFileSync("tests/fixtures/example-people.json", "utf8")) as {
      people: Person[];
      unions: Union[];
      homePersonId: string;
    };
    const model = toJsonGedcomData(data.people, data.unions);
    expect(model.indis).toHaveLength(data.people.length);
    expect(model.fams.length).toBeGreaterThan(0);
    const graph = createModelGraph(model);
    expect(graph.problems).toEqual([]);
    const layout = computeLayout(
      { startIndi: data.homePersonId },
      {
        graph,
        chart: "relatives",
        nodePlugin: createSimpleNodePlugin({ model: graph }),
        textMeasurer: createFixedTextMeasurer(),
      },
    );
    expect(layout.problems).toEqual([]);
    const drawn = new Set(layout.nodes.flatMap((node) => [node.indiId, node.spouseId].filter((id): id is string => Boolean(id))));
    for (const person of data.people) expect(drawn.has(person.id)).toBe(true);
  });
});
