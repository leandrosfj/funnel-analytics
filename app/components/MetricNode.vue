<script setup lang="ts">
import { Handle, Position } from "@vue-flow/core";
import type { NodeData } from "../../shared/ui";
const props = defineProps<{ data: NodeData; selected?: boolean }>();
const labels = {
  ad: "Impressions",
  page: "Tracked visits",
  lead: "Leads",
  sale: "Sales",
};
const state = computed(() =>
  !props.data.sourceId
    ? "no-source-bound"
    : props.data.needsSave
      ? "pending"
      : (props.data.current?.state ?? "loading"),
);
const status: Record<string, string> = {
  "has-data": "Data available",
  "no-source-bound": "No source selected",
  "no-source-for-period": "No data in this period",
  "source-degraded": "Partial data",
  "upstream-unreachable": "Metrics unavailable",
  pending: "Save to update",
  loading: "Loading",
};
const raw = computed(() =>
  props.data.needsSave ? null : props.data.current?.raw,
);
const amount = computed(() => {
  const r = raw.value;
  if (!r) return "—";
  return new Intl.NumberFormat("en-US").format(
    props.data.kind === "ad"
      ? r.impressions
      : props.data.kind === "page"
        ? r.clicks
        : props.data.kind === "lead"
          ? r.leads
          : r.sales,
  );
});
const secondary = computed(() => {
  const r = props.data.needsSave ? null : props.data.current?.rates;
  if (!r) return "—";
  if (props.data.kind === "ad")
    return r.ctr === null ? "—" : (r.ctr * 100).toFixed(2) + "%";
  if (props.data.kind === "page")
    return r.leadRate === null ? "—" : (r.leadRate * 100).toFixed(2) + "%";
  const cents = props.data.kind === "lead" ? r.cplCents : r.costPerSaleCents;
  return cents === null
    ? "—"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(cents / 100);
});
const secondaryLabel = computed(
  () =>
    ({
      ad: "Click-through rate",
      page: "Lead rate",
      lead: "Cost per lead",
      sale: "Cost per sale",
    })[props.data.kind],
);
</script>
<template>
  <div
    class="metric-node"
    :class="[data.kind, { selected }]"
    :data-state="state"
  >
    <Handle v-if="data.kind !== 'ad'" type="target" :position="Position.Left" />
    <div class="stage-type">
      <span class="stage-symbol">{{
        { ad: "◈", page: "▤", lead: "◎", sale: "◇" }[data.kind]
      }}</span
      >{{ { ad: "Ad", page: "Page", lead: "Lead", sale: "Sale" }[data.kind] }}
    </div>
    <h3>{{ data.label }}</h3>
    <p class="node-source">{{ data.sourceName }}</p>
    <div class="node-number">{{ amount }}</div>
    <p class="node-metric-label">{{ labels[data.kind] }}</p>
    <div class="node-secondary">
      <span>{{ secondaryLabel }}</span
      ><strong>{{ secondary }}</strong>
    </div>
    <span class="data-badge" :class="state">{{ status[state] }}</span
    ><Handle
      v-if="data.kind !== 'sale'"
      type="source"
      :position="Position.Right"
    />
  </div>
</template>
