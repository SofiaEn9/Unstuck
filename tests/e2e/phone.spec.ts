import { expect, test } from "./setup";

test("the menu works on a phone", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation menu" }).tap();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Tools" }).tap();
  await expect(page).toHaveURL("/tools");
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeVisible();
});

for (const path of ["/", "/tools", "/check-in", "/daily-rhythm", "/focus", "/progress", "/toolkit/managing-stress"]) {
  test(`${path} fits a phone screen without sideways scrolling`, async ({ page }) => {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}
