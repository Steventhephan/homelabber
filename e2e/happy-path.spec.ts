import { test, expect } from "@playwright/test";

// Anonymous happy path: create build → add parts → see resource panel → share → copy
// Auth flow (sign in → claim) requires OAuth credentials and is marked .skip below.

test("can create a new build", async ({ page }) => {
  await page.goto("/builds/new");
  await expect(page.getByRole("heading", { name: /untitled build/i })).toBeVisible();
});

test("can rename a build", async ({ page }) => {
  await page.goto("/builds/new");
  // Click the title to edit
  await page.getByRole("heading", { name: /untitled build/i }).click();
  const input = page.locator("input[type=text]").first();
  await input.fill("My Test Rig");
  await input.press("Enter");
  await expect(page.getByRole("heading", { name: "My Test Rig" })).toBeVisible();
});

test("can add a part to a build", async ({ page }) => {
  await page.goto("/builds/new");

  // Open part picker
  await page.getByRole("button", { name: /add your first part/i }).click();

  // Wait for modal and search results
  await expect(page.getByRole("dialog")).toBeVisible();
  const firstAddButton = page.getByRole("button", { name: /add/i }).first();
  await expect(firstAddButton).toBeVisible({ timeout: 10_000 });
  await firstAddButton.click();

  // Modal closes, item appears in build
  await expect(page.getByRole("dialog")).not.toBeVisible();
  // At least one item row is visible
  await expect(page.locator("section").first()).toBeVisible();
});

test("resource panel appears after adding parts", async ({ page }) => {
  await page.goto("/builds/new");

  await page.getByRole("button", { name: /add your first part/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const firstAddButton = page.getByRole("button", { name: /add/i }).first();
  await firstAddButton.click();

  // ResourcePanel renders after items exist
  await expect(page.locator("[data-testid=resource-panel], .resource-panel, [aria-label='Resource summary']").or(
    page.locator("text=Power").first()
  )).toBeVisible({ timeout: 5_000 });
});

test("share link copies to clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/builds/new");

  await page.getByRole("button", { name: /share link/i }).click();
  await expect(page.getByRole("button", { name: /copied!/i })).toBeVisible();
});

test("copy build creates a new build", async ({ page }) => {
  // First create a build and grab its URL
  await page.goto("/builds/new");
  const originalUrl = page.url();

  // Copy the build
  await page.getByRole("button", { name: /copy build/i }).click();

  // Should navigate to a new publicId
  await page.waitForURL(/\/builds\/[^/]+/, { timeout: 10_000 });
  expect(page.url()).not.toBe(originalUrl);
  await expect(page.getByRole("heading", { name: /untitled build/i })).toBeVisible();
});

test("shared build URL is view-only for recipients", async ({ browser }) => {
  // Create a build in one browser context (owner)
  const ownerCtx = await browser.newContext();
  const ownerPage = await ownerCtx.newPage();
  await ownerPage.goto("/builds/new");
  const buildUrl = ownerPage.url();
  await ownerCtx.close();

  // Open the same URL in a fresh context (no localStorage token)
  const viewerCtx = await browser.newContext();
  const viewerPage = await viewerCtx.newPage();
  await viewerPage.goto(buildUrl);
  await expect(viewerPage.getByText(/view-only/i)).toBeVisible();
  await viewerCtx.close();
});

test("catalog browse page loads", async ({ page }) => {
  await page.goto("/catalog");
  await expect(page.getByRole("heading", { name: /parts/i })).toBeVisible();
  // At least one product card visible
  await expect(page.locator("article, [data-testid=product-card]").first()).toBeVisible({
    timeout: 10_000,
  });
});

test("product detail page has buy button", async ({ page }) => {
  await page.goto("/catalog/dell-poweredge-r720");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: /buy on/i }).first()).toBeVisible();
});

test.skip("auth: sign in, claim anonymous build, see on dashboard", async ({ page }) => {
  // Requires OAuth credentials — run manually with AUTH_GOOGLE_ID/SECRET set.
  // Steps: goto /builds/new, add part, goto /sign-in, sign in with Google,
  // redirect to /dashboard, claim banner appears, click claim, build shows in list.
});
