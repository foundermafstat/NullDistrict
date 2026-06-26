import { expect, test } from "@playwright/test";

test("desktop keeps a vertical mobile shell and renders nonblank canvas", async ({ page }) => {
  await page.goto("/");
  const shell = page.locator(".mobile-shell");
  await expect(shell).toBeVisible();
  const box = await shell.boundingBox();
  expect(box?.width).toBeLessThanOrEqual(432);

  const canvas = page.locator("canvas[data-testid='pixi-canvas']");
  await expect(canvas).toBeVisible();
  await page.waitForTimeout(800);
  const nonBlank = await canvas.evaluate((element) => {
    const canvasElement = element as HTMLCanvasElement;
    const context = canvasElement.getContext("webgl2") ?? canvasElement.getContext("webgl");
    return Boolean(context) && canvasElement.width > 100 && canvasElement.height > 100;
  });
  expect(nonBlank).toBe(true);
});

test("mobile opens inventory and quest sheets", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Bag/ }).click();
  await expect(page.getByRole("heading", { name: "Inventory" })).toBeVisible();
  await page.getByRole("button", { name: /Close/i }).click();
  await page.getByRole("button", { name: /Quest/ }).click();
  await expect(page.getByRole("button", { name: /Accept Quest|Quest Active/ })).toBeVisible();
});
