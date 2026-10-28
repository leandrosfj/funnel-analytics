import type { Kind } from "./canvas";
import type { SourcePeriod, Consolidated } from "./metrics";
export interface NodeData {
  kind: Kind;
  label: string;
  sourceId: string | null;
  sourceName: string;
  current?: SourcePeriod;
  needsSave: boolean;
}
export interface Report {
  revision: number;
  from: string;
  to: string;
  previousFrom: string;
  previousTo: string;
  scenario: string;
  nodes: Array<{ id: string; current: SourcePeriod; previous: SourcePeriod }>;
  current: Consolidated;
  previous: Consolidated;
  comparison: {
    clicksDelta: number;
    salesDelta: number;
    costDeltaCents: number;
    clicksChange: number | null;
  } | null;
  comparisonReason: string | null;
}
