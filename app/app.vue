<script setup lang="ts">
import type { Node, Edge } from "@vue-flow/core";
import type { Ref } from "vue";
import { sameCanvas } from "#shared/canvas";
import type { Canvas, FunnelNode, Kind } from "../shared/canvas";
import type { Identity } from "../shared/session";
import type { NodeData, Report } from "../shared/ui";
interface Source {
  id: string;
  name: string;
  channel: string;
}
interface Saved {
  id: string;
  name: string;
  revision: number;
  canvas: Canvas;
}
const identity = ref<Identity | null>(null),
  booting = ref(true),
  loading = ref(false),
  saving = ref(false),
  error = ref(""),
  notice = ref(""),
  loginError = ref("");
const email = ref("owner@example.com"),
  password = ref("");
const sources = ref<Source[]>([]),
  saved = ref<Saved | null>(null),
  nodes = ref([]) as Ref<Node<NodeData>[]>,
  edges = ref([]) as Ref<Edge[]>,
  selectedId = ref("ad"),
  report = ref<Report | null>(null),
  view = ref<"canvas" | "list">("canvas"),
  addKind = ref<Kind>("lead");
let reportRequest = 0;
let workspaceGeneration = 0;
const today = new Date().toISOString().slice(0, 10),
  first = new Date(today + "T00:00:00Z");
first.setUTCDate(first.getUTCDate() - 6);
const from = ref(first.toISOString().slice(0, 10)),
  through = ref(today),
  scenario = ref("live");
const selected = computed(() =>
  nodes.value.find((n) => n.id === selectedId.value),
);
function snapshot(): Canvas {
  return {
    nodes: nodes.value.map((n) => ({
      id: n.id,
      kind: n.data!.kind,
      label: n.data!.label,
      sourceId: n.data!.sourceId,
      position: { x: n.position.x, y: n.position.y },
    })),
    edges: edges.value.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
    })),
  };
}
const dirty = computed(
  () => saved.value !== null && !sameCanvas(snapshot(), saved.value.canvas),
);
function clearWorkspace() {
  ++workspaceGeneration;
  ++reportRequest;
  loading.value = false;
  saving.value = false;
  identity.value = null;
  saved.value = null;
  report.value = null;
  sources.value = [];
  nodes.value = [];
  edges.value = [];
  selectedId.value = "";
}
function message(cause: unknown) {
  return cause instanceof Error
    ? cause.message
    : "The request could not be completed.";
}
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const workspace = workspaceGeneration;
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  let data: Record<string, unknown>;
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  if (!response.ok) {
    if (
      response.status === 401 &&
      path !== "/api/login" &&
      workspace === workspaceGeneration
    ) {
      clearWorkspace();
      loginError.value = "Your session ended. Sign in again.";
    }
    throw new Error(
      typeof data.statusMessage === "string"
        ? data.statusMessage
        : "The request could not be completed.",
    );
  }
  return data as T;
}
function decorate() {
  const old = new Map(
    saved.value?.canvas.nodes.map((n) => [n.id, n.sourceId]) ?? [],
  );
  nodes.value = nodes.value.map((n) => ({
    ...n,
    data: {
      ...n.data!,
      sourceName:
        sources.value.find((s) => s.id === n.data!.sourceId)?.name ??
        (n.data!.sourceId ? "Unavailable source" : "No source selected"),
      needsSave: old.get(n.id) !== n.data!.sourceId,
      current:
        old.get(n.id) === n.data!.sourceId
          ? report.value?.nodes.find((x) => x.id === n.id)?.current
          : undefined,
    },
  }));
}
function useSaved(value: Saved) {
  saved.value = structuredClone(value);
  nodes.value = value.canvas.nodes.map((n) => ({
    id: n.id,
    type: "metric",
    position: { ...n.position },
    data: {
      kind: n.kind,
      label: n.label,
      sourceId: n.sourceId,
      sourceName: "",
      needsSave: false,
    },
  }));
  edges.value = value.canvas.edges.map((e) => ({ ...e }));
  if (!nodes.value.some((n) => n.id === selectedId.value))
    selectedId.value = nodes.value[0]?.id ?? "";
  decorate();
}
async function refresh() {
  if (!identity.value) return;
  const generation = ++reportRequest;
  loading.value = true;
  report.value = null;
  error.value = "";
  decorate();
  try {
    const end = new Date(through.value + "T00:00:00Z");
    if (!Number.isFinite(end.getTime())) throw new Error("Select valid dates.");
    end.setUTCDate(end.getUTCDate() + 1);
    const result = await request<Report>(
      "/api/report?" +
        new URLSearchParams({
          from: from.value,
          to: end.toISOString().slice(0, 10),
          scenario: scenario.value,
        }),
    );
    if (generation !== reportRequest) return;
    if (result.revision !== saved.value?.revision)
      throw new Error(
        "The saved canvas changed in another tab. Reload to see matching metrics.",
      );
    report.value = result;
    decorate();
  } catch (cause) {
    if (generation === reportRequest) {
      report.value = null;
      decorate();
      error.value = message(cause);
    }
  } finally {
    if (generation === reportRequest) loading.value = false;
  }
}
async function load() {
  const workspace = workspaceGeneration;
  const [canvas, available] = await Promise.all([
    request<Saved>("/api/canvas"),
    request<Source[]>("/api/sources"),
  ]);
  if (workspace !== workspaceGeneration) return;
  sources.value = available;
  useSaved(canvas);
  await refresh();
}
async function login() {
  const workspace = ++workspaceGeneration;
  loginError.value = "";
  loading.value = true;
  try {
    const authenticated = await request<Identity>("/api/login", {
      method: "POST",
      body: JSON.stringify({ email: email.value, password: password.value }),
    });
    if (workspace !== workspaceGeneration) return;
    identity.value = authenticated;
    password.value = "";
    await load();
  } catch (cause) {
    if (workspace === workspaceGeneration) {
      if (identity.value) error.value = message(cause);
      else loginError.value = message(cause);
    }
  } finally {
    if (workspace === workspaceGeneration) loading.value = false;
  }
}
async function logout() {
  try {
    await request("/api/logout", { method: "POST", body: "{}" });
    clearWorkspace();
    notice.value = "";
    error.value = "";
  } catch (cause) {
    error.value = message(cause);
  }
}
async function save() {
  if (!saved.value) return;
  const workspace = workspaceGeneration;
  const submitted = snapshot();
  saving.value = true;
  error.value = "";
  notice.value = "";
  try {
    const result = await request<Saved>("/api/canvas", {
      method: "PUT",
      body: JSON.stringify({
        expectedRevision: saved.value.revision,
        canvas: submitted,
      }),
    });
    if (workspace !== workspaceGeneration) return;
    const newerDraft = !sameCanvas(snapshot(), submitted);
    if (!newerDraft) useSaved(result);
    else {
      saved.value = structuredClone(result);
      decorate();
    }
    notice.value = newerDraft
      ? "Canvas saved. Newer edits remain unsaved."
      : "Canvas saved. Your layout and source bindings are up to date.";
    await refresh();
  } catch (cause) {
    if (workspace === workspaceGeneration) error.value = message(cause);
  } finally {
    if (workspace === workspaceGeneration) saving.value = false;
  }
}
async function reload() {
  const workspace = workspaceGeneration;
  if (dirty.value && !window.confirm("Discard your unsaved canvas changes?"))
    return;
  error.value = "";
  try {
    await load();
    if (workspace === workspaceGeneration)
      notice.value = "Latest saved canvas loaded.";
  } catch (cause) {
    if (workspace === workspaceGeneration) error.value = message(cause);
  }
}
function bind(event: Event) {
  if (selected.value) {
    selected.value.data!.sourceId =
      (event.target as HTMLSelectElement).value || null;
    decorate();
  }
}
function addStage() {
  if (nodes.value.length >= 30) return;
  const id = "stage-" + crypto.randomUUID().slice(0, 8);
  nodes.value = [
    ...nodes.value,
    {
      id,
      type: "metric",
      position: {
        x: 310 * (nodes.value.length % 4),
        y: 130 + 260 * Math.floor(nodes.value.length / 4),
      },
      data: {
        kind: addKind.value,
        label: {
          ad: "New ad stage",
          page: "New page stage",
          lead: "New lead stage",
          sale: "New sale stage",
        }[addKind.value],
        sourceId: null,
        sourceName: "No source selected",
        needsSave: true,
      },
    },
  ];
  selectedId.value = id;
}
function removeStage() {
  const id = selectedId.value;
  nodes.value = nodes.value.filter((n) => n.id !== id);
  edges.value = edges.value.filter((e) => e.source !== id && e.target !== id);
  selectedId.value = nodes.value[0]?.id ?? "";
}
watch(() => nodes.value.map((n) => n.data!.sourceId).join(","), decorate);
function count(value: number | null | undefined) {
  return value === null || value === undefined
    ? "—"
    : new Intl.NumberFormat("en-US").format(value);
}
function money(value: number | null | undefined) {
  return value === null || value === undefined
    ? "—"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(value / 100);
}
function percent(value: number | null | undefined) {
  return value === null || value === undefined
    ? "—"
    : (value * 100).toFixed(2) + "%";
}
onMounted(async () => {
  view.value = window.matchMedia("(max-width:760px)").matches
    ? "list"
    : "canvas";
  try {
    identity.value = await request<Identity>("/api/me");
    await load();
  } catch {
    identity.value = null;
    loginError.value = "";
  } finally {
    booting.value = false;
  }
});
</script>
<template>
  <div v-if="booting" class="boot">Loading your workspace…</div>
  <main v-else-if="!identity" class="login-page">
    <section class="login-brand">
      <div class="brand"><span class="brand-icon">◈</span>Funnel Studio</div>
      <h1>Follow the whole<br />customer journey.</h1>
      <p>
        Connect campaign sources, arrange the stages and see what the numbers
        actually say.
      </p>
      <div class="journey-preview" aria-hidden="true">
        <span>Ad</span><i></i><span>Page</span><i></i><span>Lead</span><i></i
        ><span>Sale</span>
      </div>
      <small>An independent analytics demo with fictional data.</small>
    </section>
    <section class="login-form-wrap">
      <form class="login-form" @submit.prevent="login">
        <h2>Open your workspace</h2>
        <p class="muted">A clear view of every stage.</p>
        <label for="email">Email</label
        ><input
          id="email"
          v-model="email"
          type="email"
          maxlength="254"
          required
          autocomplete="username"
        /><label for="password">Password</label
        ><input
          id="password"
          v-model="password"
          type="password"
          maxlength="128"
          required
          autocomplete="current-password"
        />
        <p v-if="loginError" role="alert" class="error">{{ loginError }}</p>
        <button class="primary full" :disabled="loading">
          {{ loading ? "Signing in…" : "Sign in" }}
        </button>
        <div class="demo-note">
          <strong>Try a fictional workspace</strong>
          <p>
            owner@example.com · Studio Demo<br />harbor@example.com · Harbor
            Shop
          </p>
          <p>Password for both: <b>DemoFunnel2026!</b></p>
          <small>Local demo identities. No external account required.</small>
        </div>
      </form>
    </section>
  </main>
  <div v-else class="studio">
    <header class="topbar">
      <div class="brand"><span class="brand-icon">◈</span>Funnel Studio</div>
      <span class="workspace-name">{{ identity.workspace }}</span>
      <div class="account">
        <span>{{ identity.email }}</span
        ><button class="text-button" @click="logout">Sign out</button>
      </div>
    </header>
    <main class="workspace">
      <div class="heading">
        <div>
          <h1>{{ saved?.name ?? "Your funnel" }}</h1>
          <p>Arrange the journey. Connect the data. Keep the full picture.</p>
        </div>
        <span class="fictional">Fictional metrics</span>
      </div>
      <div v-if="error" role="alert" class="error">{{ error }}</div>
      <p v-if="notice" role="status" class="success">{{ notice }}</p>
      <section class="filters surface">
        <form class="period" @submit.prevent="refresh">
          <div>
            <label for="from">From</label
            ><input id="from" v-model="from" type="date" required />
          </div>
          <div>
            <label for="through">Through</label
            ><input id="through" v-model="through" type="date" required />
          </div>
          <button class="quiet" :disabled="loading">Apply period</button>
        </form>
        <div class="scenario">
          <label for="scenario">Demo scenario</label
          ><select id="scenario" v-model="scenario" @change="refresh">
            <option value="live">Healthy data</option>
            <option value="zero">Zero activity</option>
            <option value="empty">No period data</option>
            <option value="degraded">Partial source data</option>
            <option value="offline">Provider unavailable</option>
          </select>
        </div>
        <div class="period-note">
          Compared with {{ report?.previousFrom ?? "—" }} to
          {{ report?.previousTo ?? "—"
          }}<small>UTC · previous end is exclusive</small>
        </div>
      </section>
      <section class="overview" aria-label="Connected source totals">
        <div>
          <span>Tracked visits</span
          ><strong data-testid="visits-total">{{
            count(report?.current.raw?.clicks)
          }}</strong
          ><small>{{
            report?.comparison
              ? `${report.comparison.clicksDelta >= 0 ? "+" : ""}${report.comparison.clicksDelta} vs previous period`
              : "Comparison unavailable"
          }}</small>
        </div>
        <div>
          <span>Click-through rate</span
          ><strong>{{ percent(report?.current.rates?.ctr) }}</strong
          ><small>Clicks ÷ impressions</small>
        </div>
        <div>
          <span>Cost per lead</span
          ><strong>{{ money(report?.current.rates?.cplCents) }}</strong
          ><small>From total cost and leads</small>
        </div>
        <div>
          <span>Sales</span
          ><strong>{{ count(report?.current.raw?.sales) }}</strong
          ><small
            >Cost per sale
            {{ money(report?.current.rates?.costPerSaleCents) }}</small
          ><small data-testid="conversion-rate"
            >Sales conversion
            {{ percent(report?.current.rates?.conversion) }}</small
          >
        </div>
      </section>
      <p class="coverage">
        <span v-if="loading">Updating metrics…</span
        ><span v-else-if="report?.current.partial" class="partial-label"
          >Partial totals · some connected-source data is missing</span
        ><span v-else
          >Totals for {{ report?.current.sourceIds.length ?? 0 }} connected
          source{{ report?.current.sourceIds.length === 1 ? "" : "s" }} ·
          repeated bindings count once</span
        >
      </p>
      <div class="editor-grid">
        <section class="canvas-panel surface">
          <div class="canvas-toolbar">
            <div class="view-tabs" aria-label="Funnel view">
              <button
                :class="{ active: view === 'canvas' }"
                @click="view = 'canvas'"
              >
                Canvas</button
              ><button
                :class="{ active: view === 'list' }"
                @click="view = 'list'"
              >
                Stage list
              </button>
            </div>
            <div class="save-tools">
              <span v-if="dirty" class="dirty-label">Unsaved changes</span
              ><button class="quiet" @click="reload">Reload</button
              ><button
                class="primary"
                :disabled="!dirty || saving"
                @click="save"
              >
                {{ saving ? "Saving…" : "Save canvas" }}
              </button>
            </div>
          </div>
          <FunnelCanvas
            v-if="view === 'canvas'"
            v-model:nodes="nodes"
            v-model:edges="edges"
            @select="(id) => (selectedId = id)"
          />
          <div v-else class="stage-list">
            <button
              v-for="node in nodes"
              :key="node.id"
              class="stage-list-item"
              :aria-label="'Select ' + node.data!.label"
              @click="selectedId = node.id"
            >
              <div class="stage-list-title">
                <strong>{{ node.data!.label }}</strong
                ><span>{{
                  { ad: "Ad", page: "Page", lead: "Lead", sale: "Sale" }[
                    node.data!.kind
                  ]
                }}</span>
              </div>
              <p>{{ node.data!.sourceName }}</p>
              <span class="list-state">{{
                !node.data!.sourceId
                  ? "No source selected"
                  : node.data!.needsSave
                    ? "Save to update"
                    : node.data!.current?.state === "has-data"
                      ? "Data available"
                      : node.data!.current?.state === "source-degraded"
                        ? "Partial data"
                        : node.data!.current?.state === "no-source-for-period"
                          ? "No data in this period"
                          : node.data!.current?.state === "upstream-unreachable"
                            ? "Metrics unavailable"
                            : "Loading"
              }}</span
              ><strong class="list-value">{{
                count(
                  node.data!.needsSave
                    ? null
                    : node.data!.current?.raw?.[
                        {
                          ad: "impressions",
                          page: "clicks",
                          lead: "leads",
                          sale: "sales",
                        }[node.data!.kind] as
                          "impressions" | "clicks" | "leads" | "sales"
                      ],
                )
              }}</strong>
            </button>
            <p v-if="!nodes.length" class="muted">
              Add a stage to start your funnel.
            </p>
          </div>
          <div class="add-stage">
            <label class="sr-only" for="stage-kind">New stage type</label
            ><select id="stage-kind" v-model="addKind">
              <option value="ad">Ad stage</option>
              <option value="page">Page stage</option>
              <option value="lead">Lead stage</option>
              <option value="sale">Sale stage</option></select
            ><button
              class="quiet"
              :disabled="nodes.length >= 30"
              @click="addStage"
            >
              Add stage</button
            ><span
              >Connections organize the view; they do not imply measured cohort
              transitions.</span
            >
          </div>
        </section>
        <aside class="inspector surface">
          <h2>Stage details</h2>
          <template v-if="selected"
            ><p class="muted">Choose the label and metric source.</p>
            <label for="stage-label">Stage label</label
            ><input
              id="stage-label"
              v-model="selected.data!.label"
              maxlength="80"
            /><label for="stage-source">Metric source</label
            ><select
              id="stage-source"
              :value="selected.data!.sourceId ?? ''"
              @change="bind"
            >
              <option value="">No source selected</option>
              <option
                v-for="source in sources"
                :key="source.id"
                :value="source.id"
              >
                {{ source.name }} · {{ source.channel }}
              </option>
            </select>
            <p class="field-note">
              Save the canvas to apply source changes. Several stages can share
              a source without doubling the totals.
            </p>
            <div class="definition">
              <h3>What this stage measures</h3>
              <p>
                {{
                  selected.data!.kind === "ad"
                    ? "Campaign impressions and click-through rate."
                    : selected.data!.kind === "page"
                      ? "Tracked visits use click events as a page-activity proxy in this demo."
                      : selected.data!.kind === "lead"
                        ? "Lead events and cost per lead from summed raw components."
                        : "Sale events and cost per sale from summed raw components."
                }}
              </p>
            </div>
            <button class="danger-text" @click="removeStage">
              Remove stage
            </button></template
          >
          <p v-else class="muted">Select a stage in the canvas or list.</p>
        </aside>
      </div>
      <section class="trend surface">
        <div class="section-title">
          <div>
            <h2>Daily attention</h2>
            <p class="muted">
              Tracked visits across distinct connected sources. Missing data
              stays unknown.
            </p>
          </div>
          <span class="trend-period">{{ from }} – {{ through }}</span>
        </div>
        <DailyChart :days="report?.current.days ?? []" />
        <details>
          <summary>View daily numbers</summary>
          <table>
            <thead>
              <tr>
                <th>Date (UTC)</th>
                <th>Tracked visits</th>
                <th>Sales</th>
                <th>Cost</th>
                <th>Coverage</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="day in report?.current.days ?? []" :key="day.date">
                <td>{{ day.date }}</td>
                <td>{{ count(day.clicks) }}</td>
                <td>{{ count(day.sales) }}</td>
                <td>{{ money(day.costCents) }}</td>
                <td>{{ day.partial ? "Partial" : "Complete" }}</td>
              </tr>
            </tbody>
          </table>
        </details>
        <p v-if="report && !report.comparison" class="comparison-note">
          {{ report.comparisonReason }}
        </p>
      </section>
      <footer>
        <span>Fictional data. Real calculations and workspace isolation.</span
        ><span>Independent portfolio demo</span>
      </footer>
    </main>
  </div>
</template>
