import AxeBuilder from "@axe-core/playwright"
import { expect, type Page } from "@playwright/test"

export const expectNoContrastViolations = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2aa", "wcag22aa"])
    .withRules(["color-contrast"])
    .analyze()
  expect(
    results.violations.map((v) => ({
      id: v.id,
      targets: v.nodes.map((n) => n.target),
    })),
  ).toEqual([])
}

export const htmlClass = (page: Page): Promise<string> =>
  page.evaluate(() => document.documentElement.className)
