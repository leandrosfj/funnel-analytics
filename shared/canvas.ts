import { z } from "zod";
export const kinds = ["ad", "page", "lead", "sale"] as const;
export type Kind = (typeof kinds)[number];
export interface FunnelNode {
  id: string;
  kind: Kind;
  label: string;
  sourceId: string | null;
  position: { x: number; y: number };
}
export interface Canvas {
  nodes: FunnelNode[];
  edges: Array<{ id: string; source: string; target: string }>;
}
const id = z.string().regex(/^[A-Za-z0-9_-]{1,48}$/);
const node = z
  .object({
    id,
    kind: z.enum(kinds),
    label: z.string().trim().min(1).max(80),
    sourceId: z.uuid().nullable(),
    position: z
      .object({
        x: z.number().min(-10000).max(10000),
        y: z.number().min(-10000).max(10000),
      })
      .strict(),
  })
  .strict();
export const canvasSchema = z
  .object({
    nodes: z.array(node).max(30),
    edges: z.array(z.object({ id, source: id, target: id }).strict()).max(60),
  })
  .strict()
  .superRefine((canvas, ctx) => {
    const ids = new Map(canvas.nodes.map((n) => [n.id, n]));
    const edges = new Set(canvas.edges.map((e) => e.id));
    const pairs = new Set(canvas.edges.map((e) => e.source + ">" + e.target));
    if (
      ids.size !== canvas.nodes.length ||
      edges.size !== canvas.edges.length ||
      pairs.size !== canvas.edges.length
    )
      ctx.addIssue({
        code: "custom",
        message: "Node and edge identifiers must be unique.",
      });
    for (const edge of canvas.edges) {
      const source = ids.get(edge.source),
        target = ids.get(edge.target);
      if (
        !source ||
        !target ||
        kinds.indexOf(source.kind) >= kinds.indexOf(target.kind)
      )
        ctx.addIssue({
          code: "custom",
          message: "Connect existing stages in forward order.",
        });
    }
  });

export function sameCanvas(a: Canvas, b: Canvas) {
  const left = canvasSchema.safeParse(a),
    right = canvasSchema.safeParse(b);
  return (
    left.success &&
    right.success &&
    JSON.stringify(left.data) === JSON.stringify(right.data)
  );
}
