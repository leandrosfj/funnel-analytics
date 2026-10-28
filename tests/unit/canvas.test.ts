import { it, expect } from "vitest";
import { canvasSchema, sameCanvas } from "../../shared/canvas";
const canvas = {
  nodes: [
    {
      id: "ad",
      kind: "ad",
      label: "Awareness",
      sourceId: null,
      position: { x: 0, y: 0 },
    },
    {
      id: "sale",
      kind: "sale",
      label: "Sales",
      sourceId: null,
      position: { x: 400, y: 0 },
    },
  ],
  edges: [{ id: "edge", source: "ad", target: "sale" }],
};
it("accepts a forward typed canvas with an unbound source", () =>
  expect(canvasSchema.safeParse(canvas).success).toBe(true));
it("rejects duplicate nodes, reverse edges and unknown endpoints", () => {
  for (const value of [
    { ...canvas, nodes: [canvas.nodes[0], canvas.nodes[0]] },
    { ...canvas, edges: [{ id: "x", source: "sale", target: "ad" }] },
    { ...canvas, edges: [{ id: "x", source: "ad", target: "missing" }] },
  ])
    expect(canvasSchema.safeParse(value).success).toBe(false);
});
it("rejects nonfinite positions and extra fields", () => {
  expect(
    canvasSchema.safeParse({
      ...canvas,
      nodes: [{ ...canvas.nodes[0], position: { x: Infinity, y: 0 } }],
    }).success,
  ).toBe(false);
  expect(
    canvasSchema.safeParse({ ...canvas, tenantId: "forged" }).success,
  ).toBe(false);
});

it("compares saved JSONB by content despite property ordering", () => {
  const a = canvasSchema.parse(canvas);
  const b = structuredClone(a);
  b.nodes[0] = {
    position: { y: 0, x: 0 },
    sourceId: null,
    label: "Awareness",
    kind: "ad",
    id: "ad",
  };
  expect(sameCanvas(a, b)).toBe(true);
  b.nodes[0].position.x = 42;
  expect(sameCanvas(a, b)).toBe(false);
  b.nodes[0].position.x = 0;
  b.nodes[0].sourceId = "33333333-3333-4333-8333-333333333331";
  expect(sameCanvas(a, b)).toBe(false);
});

it("keeps invalid label drafts editable and dirty without throwing", () => {
  const a = canvasSchema.parse(canvas);
  const draft = structuredClone(a);
  draft.nodes[0].label = "";
  expect(() => sameCanvas(draft, a)).not.toThrow();
  expect(sameCanvas(draft, a)).toBe(false);
});
