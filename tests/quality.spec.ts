import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openSettled, PAGES } from "./pages";

for (const { name, path } of PAGES) {
  test(`quality: ${name}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    await openSettled(page, path);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect.soft(errors, "browser errors").toEqual([]);
    expect.soft(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
    expect(
      violations.map((v) => `${v.impact} ${v.id} x${v.nodes.length}: ${v.nodes[0].target} | ${v.nodes[0].any[0]?.message ?? v.help}`),
      "WCAG A/AA violations",
    ).toEqual([]);
  });
}
