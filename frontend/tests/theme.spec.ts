import fs from "node:fs"
import path from "node:path"
import { expect, type Page, test } from "@playwright/test"
import { expectNoContrastViolations, htmlClass } from "./utils/axe.ts"

const KEY = "vite-ui-theme"
const signedOut = { cookies: [], origins: [] }
const AUTH_ROUTES = [
  "/login",
  "/signup",
  "/recover-password",
  "/reset-password?token=x",
]
const APP_ROUTES = ["/", "/items", "/admin", "/settings"]

const setStored = (page: Page, value: string) =>
  page.addInitScript(
    ([k, v]) => window.localStorage.setItem(k, v),
    [KEY, value],
  )

const choose = async (page: Page, mode: string) => {
  await page.getByTestId("theme-button").first().click()
  await page.getByTestId(mode).click()
  await expect(page.getByTestId(mode)).toBeHidden()
}

test.describe("signed out", () => {
  test.use({ storageState: signedOut })

  test("AC1 stored dark beats OS light before hydration", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" })
    await setStored(page, "dark")
    await page.route("**/src/main.tsx*", (route) => route.abort()) // only the inline script can set the class
    await page.goto("/login", { waitUntil: "domcontentloaded" })
    expect(await htmlClass(page)).toContain("dark")
  })

  test("AC2 stored light, OS dark never adds dark", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" })
    await setStored(page, "light")
    await page.addInitScript(() => {
      const w = window as unknown as { __classes: string[] }
      w.__classes = []
      new MutationObserver(() =>
        w.__classes.push(document.documentElement.className),
      ).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      })
    })
    await page.goto("/login")
    await expect(page.getByTestId("email-input")).toBeVisible()
    const classes = await page.evaluate(
      () => (window as unknown as { __classes: string[] }).__classes,
    )
    expect(classes.some((c) => c.includes("dark"))).toBe(false)
    expect(await htmlClass(page)).toContain("light")
  })

  for (const scheme of ["dark", "light"] as const) {
    test(`AC3 no stored theme follows OS (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto("/login")
      expect(await htmlClass(page)).toBe(scheme)
    })
  }

  test("AC4a invalid stored value is ignored", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" })
    await setStored(page, "foo")
    await page.goto("/login")
    await expect(page.getByTestId("email-input")).toBeVisible()
    const cls = await htmlClass(page)
    expect(cls).toBe("dark")
    expect(cls).not.toContain("foo")
  })

  test("AC4b throwing storage does not crash", async ({ page }) => {
    const errors: Error[] = []
    page.on("pageerror", (e) => errors.push(e))
    await page.addInitScript(() => {
      const orig = Storage.prototype.getItem
      Storage.prototype.getItem = function (k: string) {
        if (k === "vite-ui-theme") throw new Error("denied")
        return orig.call(this, k)
      }
    })
    await page.goto("/login")
    await expect(page.getByTestId("email-input")).toBeVisible()
    expect(errors).toEqual([])
  })

  for (const route of AUTH_ROUTES) {
    test(`AC8 auth page toggle ${route}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: "light" })
      await page.goto(route)
      await choose(page, "dark-mode")
      expect(await htmlClass(page)).toBe("dark")
      expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe(
        "dark",
      )
    })
  }

  for (const mode of ["light", "dark"]) {
    for (const route of [...AUTH_ROUTES, "/does-not-exist"]) {
      test(`AC10 contrast ${mode} ${route}`, async ({ page }) => {
        await setStored(page, mode)
        await page.goto(route)
        await page.waitForLoadState("networkidle")
        await expectNoContrastViolations(page)
      })
    }
  }
})

test.describe("signed in", () => {
  test("AC5 switching", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" })
    await page.goto("/")
    for (const [id, stored, cls] of [
      ["dark-mode", "dark", "dark"],
      ["light-mode", "light", "light"],
      ["system-mode", "system", "light"],
    ]) {
      await choose(page, id)
      expect(await htmlClass(page)).toBe(cls)
      expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBe(
        stored,
      )
    }
  })

  test("AC6 persistence across reload", async ({ page }) => {
    await page.goto("/")
    await choose(page, "dark-mode")
    await page.reload()
    expect(await htmlClass(page)).toBe("dark")
  })

  test("AC7 system follows OS live", async ({ page }) => {
    await page.goto("/")
    await choose(page, "system-mode")
    await page.emulateMedia({ colorScheme: "dark" })
    await expect(page.locator("html")).toHaveClass("dark")
    await page.emulateMedia({ colorScheme: "light" })
    await expect(page.locator("html")).toHaveClass("light")
  })

  for (const mode of ["light", "dark"]) {
    for (const route of APP_ROUTES) {
      test(`AC10 contrast ${mode} ${route}`, async ({ page }) => {
        await setStored(page, mode)
        await page.goto(route)
        await page.waitForLoadState("networkidle")
        await expectNoContrastViolations(page)
      })
    }
    test(`AC10 contrast ${mode} appearance menu open`, async ({ page }) => {
      await setStored(page, mode)
      await page.goto("/")
      await page.getByTestId("theme-button").first().click()
      await expect(page.getByTestId("dark-mode")).toBeVisible()
      await expectNoContrastViolations(page)
    })
  }

  test("AC11 theme button is keyboard focusable with visible focus", async ({
    page,
  }) => {
    await page.goto("/")
    const btn = page.getByTestId("theme-button").first()
    await expect(btn).toHaveAccessibleName(/toggle theme|appearance/i)
    await btn.focus()
    await expect(btn).toBeFocused()
    const style = await btn.evaluate((el) => {
      const s = getComputedStyle(el)
      return `${s.outlineStyle}|${s.boxShadow}`
    })
    expect(style).not.toBe("none|none")
  })
})

test("AC9 no hardcoded palette classes", () => {
  const root = path.join(process.cwd(), "src")
  const re = /(bg|text)-(zinc|green|gray)-\d+|text-white/
  const hits: string[] = []
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name)
      if (e.isDirectory()) {
        if (full.includes(path.join("components", "ui"))) continue
        walk(full)
      } else if (
        /\.(tsx?|css)$/.test(e.name) &&
        re.test(fs.readFileSync(full, "utf8"))
      ) {
        hits.push(path.relative(root, full))
      }
    }
  }
  walk(root)
  expect(hits).toEqual([])
})
