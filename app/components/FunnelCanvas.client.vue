<script setup lang="ts">
import {
  VueFlow,
  useVueFlow,
  MarkerType,
  type Node,
  type Edge,
  type Connection,
} from "@vue-flow/core";
import type { NodeData } from "../../shared/ui";
const nodes = defineModel<Node<NodeData>[]>("nodes", { required: true });
const edges = defineModel<Edge[]>("edges", { required: true });
const emit = defineEmits<{ select: [id: string] }>();
const { fitView, zoomIn, zoomOut } = useVueFlow({ id: "studio-canvas" });
const order = ["ad", "page", "lead", "sale"];
function connect(c: Connection) {
  if (!c.source || !c.target) return;
  const a = nodes.value.find((n) => n.id === c.source),
    b = nodes.value.find((n) => n.id === c.target);
  if (
    !a ||
    !b ||
    order.indexOf(a.data!.kind) >= order.indexOf(b.data!.kind) ||
    edges.value.some((e) => e.source === c.source && e.target === c.target)
  )
    return;
  edges.value = [
    ...edges.value,
    {
      id: c.source + "-" + c.target,
      source: c.source,
      target: c.target,
      markerEnd: MarkerType.ArrowClosed,
    },
  ];
}
</script>
<template>
  <div class="canvas-shell">
    <VueFlow
      id="studio-canvas"
      v-model:nodes="nodes"
      v-model:edges="edges"
      fit-view-on-init
      :min-zoom="0.2"
      :max-zoom="1.5"
      :default-edge-options="{ markerEnd: MarkerType.ArrowClosed }"
      @node-click="({ node }) => emit('select', node.id)"
      @connect="connect"
      ><template #node-metric="props"
        ><MetricNode :data="props.data" :selected="props.selected" /></template
    ></VueFlow>
    <div class="canvas-controls">
      <button aria-label="Zoom out" @click="zoomOut()">−</button
      ><button aria-label="Zoom in" @click="zoomIn()">+</button
      ><button @click="fitView({ padding: 0.16, duration: 0 })">
        Fit canvas
      </button>
    </div>
    <p class="canvas-help">
      Drag stages to arrange. Connect handles in stage order.
    </p>
  </div>
</template>
