import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const capture = process.env.CAPTURE_SCREENSHOTS === "1";
async function shot(
  page: import("@playwright/test").Page,
  name: string,
  project: string,
) {
  if (!capture) return;
  if (name !== "login") {
    await expect(page.locator(".coverage")).toBeVisible();
    await expect(page.locator(".coverage")).not.toContainText("Updating");
  }
  await mkdir("docs/screenshots", { recursive: true });
  await page.screenshot({
    path: `docs/screenshots/v0.1.0-${name}-${project}.png`,
    fullPage: true,
  });
}
test.beforeEach(async ({ request }) => {
  const headers = { Origin: "http://localhost:3001" };
  await request.post("/api/login", {
    headers,
    data: { email: "owner@example.com", password: "DemoFunnel2026!" },
  });
  const current = await (await request.get("/api/canvas")).json();
  current.canvas.nodes.forEach(
    (node: { position: { x: number; y: number } }, index: number) => {
      node.position = { x: index * 310, y: 130 };
    },
  );
  current.canvas.nodes.find((n: { id: string }) => n.id === "ad").label =
    "Campaign reach";
  current.canvas.nodes.find((n: { id: string }) => n.id === "ad").sourceId =
    "33333333-3333-4333-8333-333333333331";
  expect(
    (
      await request.put("/api/canvas", {
        headers,
        data: { expectedRevision: current.revision, canvas: current.canvas },
      })
    ).ok(),
  ).toBe(true);
  await request.post("/api/logout", { headers, data: {} });
});
test("isolated visual analytics, five states and persistent canvas editing", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Open your workspace" }),
  ).toBeVisible();
  await shot(page, "login", info.project.name);
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.DEMO_PASSWORD || "DemoFunnel2026!");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Autumn collection", exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("visits-total")).not.toHaveText("—");
  if (info.project.name === "desktop")
    await expect(page.locator(".vue-flow__node")).toHaveCount(4);
  else await expect(page.locator(".stage-list-item")).toHaveCount(4);
  await expect(page.getByTestId("conversion-rate")).toHaveText(
    /Sales conversion \d/,
  );
  await shot(page, "workspace", info.project.name);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  for (const [scenario, name, text] of [
    ["zero", "zero-activity", "0"],
    ["empty", "no-period-data", "—"],
    ["degraded", "partial-source", null],
    ["offline", "provider-unavailable", "—"],
  ] as const) {
    await page.getByLabel("Demo scenario").selectOption(scenario);
    await expect(page.locator(".coverage")).not.toContainText("Updating");
    if (text !== null)
      await expect(page.getByTestId("visits-total")).toHaveText(text);
    if (scenario === "degraded")
      await expect(page.locator(".coverage")).toContainText("Partial totals");
    await shot(page, name, info.project.name);
  }
  await page.getByLabel("Demo scenario").selectOption("live");
  await expect(page.getByTestId("visits-total")).not.toHaveText("—");
  if (info.project.name === "desktop")
    await page.locator('.vue-flow__node[data-id="ad"]').click();
  else
    await page
      .getByRole("button", { name: "Select Campaign reach", exact: true })
      .click();
  await page.getByLabel("Metric source", { exact: true }).selectOption("");
  await page.getByRole("button", { name: "Save canvas", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Canvas saved");
  await expect(
    page
      .locator(
        info.project.name === "desktop"
          ? '.vue-flow__node[data-id="ad"]'
          : ".stage-list-item",
      )
      .first(),
  ).toContainText("No source selected");
  await shot(page, "unbound-source", info.project.name);
  await page
    .getByLabel("Metric source", { exact: true })
    .selectOption({ label: "Autumn collection · Paid social" });
  await page.getByLabel("Stage label", { exact: true }).fill("");
  await expect(page.locator(".dirty-label")).toBeVisible();
  await page.getByLabel("Stage label", { exact: true }).fill("Campaign reach");
  await page.getByRole("button", { name: "Save canvas", exact: true }).click();
  await expect(page.locator(".dirty-label")).toHaveCount(0);
  if (info.project.name === "desktop") {
    const before = await page.evaluate(
      async () =>
        (await (await fetch("/api/canvas")).json()).canvas.nodes.find(
          (n: { id: string }) => n.id === "ad",
        ).position,
    );
    const node = page.locator('.vue-flow__node[data-id="ad"]');
    const box = await node.boundingBox();
    if (!box) throw new Error("Canvas node is not measurable");
    await page.mouse.move(box.x + 50, box.y + 35);
    await page.mouse.down();
    await page.mouse.move(box.x + 15, box.y + 75, { steps: 12 });
    await page.mouse.up();
    await expect(
      page.getByRole("button", { name: "Save canvas", exact: true }),
    ).toBeEnabled();
    await page
      .getByRole("button", { name: "Save canvas", exact: true })
      .click();
    await expect(page.locator(".dirty-label")).toHaveCount(0);
    const after = await page.evaluate(
      async () =>
        (await (await fetch("/api/canvas")).json()).canvas.nodes.find(
          (n: { id: string }) => n.id === "ad",
        ).position,
    );
    expect(after).not.toEqual(before);
    await page.reload();
    await expect(page.getByTestId("visits-total")).not.toHaveText("—");
    await expect(page.locator(".dirty-label")).toHaveCount(0);
    const reloaded = await page.evaluate(
      async () =>
        (await (await fetch("/api/canvas")).json()).canvas.nodes.find(
          (n: { id: string }) => n.id === "ad",
        ).position,
    );
    expect(reloaded).toEqual(after);
    await shot(page, "edited-canvas", info.project.name);
  }
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Open your workspace" }),
  ).toBeVisible();
  await page.getByLabel("Email", { exact: true }).fill("harbor@example.com");
  await page
    .getByLabel("Password", { exact: true })
    .fill(process.env.DEMO_PASSWORD || "DemoFunnel2026!");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Harbor launch", exact: true }),
  ).toBeVisible();
  await expect(page.locator("#stage-source")).not.toContainText(
    "Autumn collection",
  );
  await shot(page, "second-workspace", info.project.name);
  expect(errors).toEqual([]);
});

test("drafts, stale workspace responses and canvas revisions stay consistent", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const signIn = async (email = "owner@example.com") => {
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill("DemoFunnel2026!");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
  };
  await signIn();
  await expect(page.getByTestId("visits-total")).not.toHaveText("—");
  const label = page.getByLabel("Stage label", { exact: true });
  await label.fill("Saved before delay");
  let release!: () => void;
  let intercepted!: () => void;
  const arrived = new Promise<void>((resolve) => {
    intercepted = resolve;
  });
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/canvas", async (route) => {
    if (route.request().method() !== "PUT") return route.continue();
    const response = await route.fetch();
    intercepted();
    await pending;
    await route.fulfill({ response });
  });
  await page.getByRole("button", { name: "Save canvas", exact: true }).click();
  await arrived;
  await label.fill("Draft typed during save");
  release();
  await expect(page.getByRole("status")).toContainText("Canvas saved");
  await expect(label).toHaveValue("Draft typed during save");
  await expect(page.locator(".dirty-label")).toBeVisible();
  await page.unroute("**/api/canvas");
  await label.fill("Campaign reach");
  await page.getByRole("button", { name: "Save canvas", exact: true }).click();
  await expect(page.locator(".dirty-label")).toHaveCount(0);

  // A stale report cannot be attached to the currently displayed source names.
  await page.route("**/api/report?**", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    await route.fulfill({
      response,
      json: { ...body, revision: body.revision + 1 },
    });
  });
  await page.getByRole("button", { name: "Apply period", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Reload to see matching metrics",
  );
  await expect(page.getByTestId("visits-total")).toHaveText("—");
  await page.unroute("**/api/report?**");

  let releaseOld!: () => void;
  let oldArrived!: () => void;
  const oldReady = new Promise<void>((resolve) => {
    oldArrived = resolve;
  });
  const oldPending = new Promise<void>((resolve) => {
    releaseOld = resolve;
  });
  await page.route("**/api/canvas", async (route) => {
    if (route.request().method() !== "PUT") return route.continue();
    const response = await route.fetch();
    oldArrived();
    await oldPending;
    await route.fulfill({ response });
  });
  await label.fill("Campaign reach");
  await page.getByLabel("Metric source", { exact: true }).selectOption("");
  await page.getByRole("button", { name: "Save canvas", exact: true }).click();
  await oldReady;
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await signIn("harbor@example.com");
  await expect(
    page.getByRole("heading", { name: "Harbor launch", exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("visits-total")).not.toHaveText("—");
  const oldResponse = page.waitForResponse(
    (r) => r.url().endsWith("/api/canvas") && r.request().method() === "PUT",
  );
  releaseOld();
  await oldResponse;
  await expect(
    page.getByRole("heading", { name: "Harbor launch", exact: true }),
  ).toBeVisible();
  await expect(page.locator("#stage-source")).not.toContainText(
    "Autumn collection",
  );
  await page.unroute("**/api/canvas");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();

  // A storage failure after successful authentication is visible in the studio.
  await page.route("**/api/canvas", (route) =>
    route.fulfill({
      status: 503,
      json: { statusMessage: "Storage temporarily unavailable." },
    }),
  );
  await signIn();
  await expect(page.getByRole("alert")).toContainText(
    "Storage temporarily unavailable",
  );
  await page.unroute("**/api/canvas");
  await page.getByRole("button", { name: "Reload", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Autumn collection", exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Metric source", { exact: true })
    .selectOption({ label: "Autumn collection · Paid social" });
  await page.getByRole("button", { name: "Save canvas", exact: true }).click();
  await expect(page.locator(".dirty-label")).toHaveCount(0);
  expect(errors).toEqual([]);
});
