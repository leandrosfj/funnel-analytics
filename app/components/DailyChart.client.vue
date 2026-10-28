<script setup lang="ts">
import Chart from "chart.js/auto";
import type { Consolidated } from "../../shared/metrics";
const props = defineProps<{ days: Consolidated["days"] }>();
const element = ref<HTMLCanvasElement>();
let chart: Chart | undefined;
function render() {
  if (!element.value) return;
  chart?.destroy();
  chart = new Chart(element.value, {
    type: "line",
    data: {
      labels: props.days.map((d) => d.date.slice(5)),
      datasets: [
        {
          label: "Tracked visits",
          data: props.days.map((d) => d.clicks),
          borderColor: "#6b52d9",
          backgroundColor: "#ede8ff",
          pointBackgroundColor: "#6b52d9",
          pointRadius: 3,
          borderWidth: 2,
          tension: 0.25,
          fill: true,
          spanGaps: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            afterLabel: (context) =>
              props.days[context.dataIndex]?.partial
                ? "Partial source coverage"
                : "",
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxTicksLimit: 8, color: "#738091" },
        },
        y: {
          beginAtZero: true,
          grid: { color: "#edf0f5" },
          ticks: { precision: 0, color: "#738091" },
        },
      },
    },
  });
}
onMounted(render);
watch(() => props.days, render, { deep: true });
onBeforeUnmount(() => chart?.destroy());
</script>
<template>
  <div class="daily-chart">
    <canvas
      ref="element"
      role="img"
      aria-label="Daily tracked visits; missing source data remains a gap"
    ></canvas>
  </div>
</template>
