import { describe, expect, it } from "vitest";
import type { Union } from "../src/types";
import { unionFadesChildCard, unionLineConf } from "../src/union-line";

describe("union line confidence", () => {
  it("keeps the current line default when conf is absent", () => {
    expect(unionLineConf({ a: "leadParent", children: ["child"] }, "Confirmed")).toBe("Confirmed");
    expect(unionLineConf({ a: "leadParent", children: ["child"] }, "Likely")).toBe("Likely");
    expect(unionLineConf({ a: "leadParent", children: ["child"], lead: true }, "Confirmed")).toBe("Lead");
    expect(unionFadesChildCard({ a: "leadParent", children: ["child"], lead: true })).toBe(true);
  });

  it("lets a union set its own line confidence without fading the child card", () => {
    const union: Union = { a: "leadParent", b: "otherParent", children: ["child"], conf: "Lead" };
    expect(unionLineConf(union, "Confirmed")).toBe("Lead");
    expect(unionLineConf({ ...union, conf: "Likely" }, "Confirmed")).toBe("Likely");
    expect(unionLineConf({ ...union, conf: "Confirmed" }, "Lead")).toBe("Confirmed");
    expect(unionFadesChildCard(union)).toBe(false);
    expect(unionFadesChildCard({ ...union, lead: true })).toBe(false);
  });
});
