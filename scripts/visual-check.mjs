import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const baseUrl = process.env.APP_URL || "http://127.0.0.1:5173";
const screenshotDir = path.resolve("artifacts/screenshots");
await fs.mkdir(screenshotDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});

const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(12_000);
const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(error.message));

await page.goto(baseUrl, { waitUntil: "networkidle" });
await page.screenshot({ path: path.join(screenshotDir, "01-intro.png"), fullPage: true });

const heading = await page.locator("h1").first().innerText();
const siteFooterCount = await page.locator(".site-footer").count();
const alwaysOnTopButtonOnWeb = await page.locator(".always-on-top-button").count();
const compactRadiusAudit = await page.evaluate(() => {
  const selectors = [
    ".composer-card",
    ".function-trigger",
    ".idea-field",
    ".compile-button",
    ".inspector-card",
    ".header-icon-button",
  ];
  return selectors.map((selector) => {
    const element = document.querySelector(selector);
    return {
      selector,
      radius: element ? Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) : null,
    };
  });
});
const intentEditorAudit = await page.evaluate(() => {
  const trigger = document.querySelector(".function-trigger");
  const field = document.querySelector(".idea-field");
  if (!trigger || !field) return null;
  const triggerStyle = getComputedStyle(trigger);
  const fieldStyle = getComputedStyle(field);
  return {
    triggerLeft: trigger.getBoundingClientRect().left,
    triggerWidth: trigger.getBoundingClientRect().width,
    fieldLeft: field.getBoundingClientRect().left,
    fieldWidth: field.getBoundingClientRect().width,
    triggerBottomLeftRadius: triggerStyle.borderBottomLeftRadius,
    triggerMarginBottom: triggerStyle.marginBottom,
    fieldTopLeftRadius: fieldStyle.borderTopLeftRadius,
  };
});
const compactRadiusValid = compactRadiusAudit.every(
  (item) => item.radius !== null && item.radius <= 10,
);
const intentEditorIntegrated =
  intentEditorAudit !== null &&
  Math.abs(intentEditorAudit.triggerLeft - intentEditorAudit.fieldLeft) < 0.5 &&
  intentEditorAudit.triggerWidth < intentEditorAudit.fieldWidth * 0.65 &&
  intentEditorAudit.triggerBottomLeftRadius === "0px" &&
  intentEditorAudit.triggerMarginBottom === "-1px" &&
  intentEditorAudit.fieldTopLeftRadius === "0px";
if (
  siteFooterCount !== 0 ||
  alwaysOnTopButtonOnWeb !== 0 ||
  !compactRadiusValid ||
  !intentEditorIntegrated
) {
  throw new Error(
    `Chrome cleanup failed: ${JSON.stringify({
      siteFooterCount,
      alwaysOnTopButtonOnWeb,
      compactRadiusAudit,
      intentEditorAudit,
    })}`,
  );
}
const manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
const serviceWorkerState = await page.evaluate(async () => {
  if (!("serviceWorker" in navigator)) return "unsupported";
  const registration = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((resolve) => setTimeout(() => resolve(null), 3_000)),
  ]);
  return registration?.active?.state || "missing";
});
const initialOverflow = await page.evaluate(
  () => document.documentElement.scrollWidth - window.innerWidth,
);

const contentPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
contentPage.setDefaultTimeout(12_000);
await contentPage.goto(baseUrl, { waitUntil: "networkidle" });
await contentPage.locator(".function-trigger").click();
await contentPage.locator(".function-drawer").waitFor();
const creationModeCount = await contentPage.locator(".creation-mode-grid button").count();
await contentPage.getByRole("button", { name: /商务写作/ }).click();
const artifactOptionsVisible = await contentPage.locator(".artifact-option-grid").isVisible();
await contentPage
  .locator(".artifact-option-grid button")
  .filter({ hasText: "PPT 演示" })
  .click();
await contentPage.waitForTimeout(250);
await contentPage.screenshot({
  path: path.join(screenshotDir, "02b-function-drawer.png"),
  fullPage: true,
});
await contentPage.locator(".function-drawer .primary-action").click();
await contentPage.locator("textarea").fill(
  "向管理层汇报第三季度项目进展，说明风险、负责人和下一步计划。",
);
await contentPage.locator(".compile-button").click();
await contentPage.locator(".result-main").waitFor();
const contentCategory = (
  await contentPage.locator(".result-title-block > div > span").innerText()
).trim();
const contentPrompt = await contentPage.locator(".prompt-document pre").innerText();
const contentOverflow = await contentPage.evaluate(
  () => document.documentElement.scrollWidth - window.innerWidth,
);
await contentPage.screenshot({
  path: path.join(screenshotDir, "03b-content-result.png"),
  fullPage: true,
});

await page.locator("textarea").fill(
  "做一个记录每天喝水的小程序，界面清爽一点，能提醒我。",
);
await page.waitForTimeout(250);
await page.screenshot({ path: path.join(screenshotDir, "02-typed.png"), fullPage: true });

const compileButton = page.locator(".compile-button");
await compileButton.dispatchEvent("pointerdown", { clientX: 100, clientY: 100, pointerId: 1 });
const rippleCount = await compileButton.locator(".button-ripple").count();
await compileButton.click();
await page.locator(".result-main").waitFor();
await page.screenshot({ path: path.join(screenshotDir, "03-result.png"), fullPage: true });

const resultTitle = await page.locator(".result-title-block h1").innerText();
const promptLength = (await page.locator(".prompt-document pre").innerText()).length;
const outputSectionCount = await page.locator(".prompt-tabs [role=tab]").count();
const outputSubtabCount = await page.locator(".output-subtabs [role=tab]").count();
const desktopOverflow = await page.evaluate(
  () => document.documentElement.scrollWidth - window.innerWidth,
);

await page.getByRole("tab", { name: "分步版" }).click();
const stagedContainsVerification = (await page.locator(".prompt-document pre").innerText()).includes(
  "验证",
);

await page.locator(".header-icon-button").last().click();
await page.locator(".settings-drawer").waitFor();
const providerCount = await page.locator(".provider-card").count();
const providerLogoCount = await page.locator(".provider-logo img").count();
await page.waitForFunction(() =>
  [...document.querySelectorAll(".provider-logo img")].every(
    (image) => image.complete && image.naturalWidth > 0,
  ),
);
const providerIconsLoaded = await page.evaluate(() =>
  [...document.querySelectorAll(".provider-logo img")].every(
    (image) => image.complete && image.naturalWidth > 0,
  ),
);
const providerGrid = page.locator(".provider-grid");
const providerGridLines = page.locator(".provider-grid-lines");
const providerGridRestOpacity = await providerGridLines.evaluate(
  (element) => getComputedStyle(element).opacity,
);
await page.waitForTimeout(350);
await page.screenshot({ path: path.join(screenshotDir, "04-settings.png"), fullPage: true });
await providerGrid.hover({ position: { x: 110, y: 86 } });
await page.waitForFunction(
  () => Number.parseFloat(getComputedStyle(document.querySelector(".provider-grid-lines")).opacity) > 0.9,
);
await page.waitForTimeout(200);
const providerGridHoverOpacity = await providerGridLines.evaluate(
  (element) => getComputedStyle(element).opacity,
);
const providerGridGradient = await providerGridLines.evaluate(
  (element) => getComputedStyle(element).backgroundImage,
);
const providerGridOrigin = await providerGrid.evaluate((element) => ({
  x: element.style.getPropertyValue("--provider-grid-x"),
  y: element.style.getPropertyValue("--provider-grid-y"),
}));
const providerGridLinesHidden =
  providerGridRestOpacity === "0" &&
  Number.parseFloat(providerGridHoverOpacity) > 0.9 &&
  providerGridGradient.includes("radial-gradient") &&
  providerGridOrigin.x !== "" &&
  providerGridOrigin.y !== "";
if (providerLogoCount !== 12 || !providerIconsLoaded || !providerGridLinesHidden) {
  throw new Error(
    `Provider visual validation failed: ${JSON.stringify({
      providerLogoCount,
      providerIconsLoaded,
      providerGridRestOpacity,
      providerGridHoverOpacity,
      providerGridGradient,
      providerGridOrigin,
    })}`,
  );
}
await page.screenshot({
  path: path.join(screenshotDir, "04a-provider-grid-hover.png"),
  fullPage: true,
});

await page.getByRole("tab", { name: "个性化" }).click();
const settingsTabCount = await page.locator(".settings-tabs [role=tab]").count();
const borderPresetCount = await page.locator(".border-preset-options button").count();
const defaultBorderPreset = await page.evaluate(
  () => document.documentElement.dataset.borderPreset,
);
const cardsBorderPresetButton = page.getByRole("button", { name: "独立卡片", exact: true });
await cardsBorderPresetButton.click();
await page.waitForFunction(
  () => document.documentElement.dataset.borderPreset === "cards",
);
await page.waitForTimeout(220);
const cardsBorderPresetApplied =
  (await cardsBorderPresetButton.getAttribute("aria-pressed")) === "true";
await page.screenshot({
  path: path.join(screenshotDir, "04b-border-cards.png"),
  fullPage: true,
});
const integratedBorderPresetButton = page.getByRole("button", { name: "整合分区", exact: true });
await integratedBorderPresetButton.click();
await page.waitForFunction(
  () => document.documentElement.dataset.borderPreset === "integrated",
);
const integratedBorderPresetApplied =
  (await integratedBorderPresetButton.getAttribute("aria-pressed")) === "true";
if (
  borderPresetCount !== 2 ||
  defaultBorderPreset !== "integrated" ||
  !cardsBorderPresetApplied ||
  !integratedBorderPresetApplied
) {
  throw new Error(
    `Border preset validation failed: ${JSON.stringify({
      borderPresetCount,
      defaultBorderPreset,
      cardsBorderPresetApplied,
      integratedBorderPresetApplied,
    })}`,
  );
}
const standardHeadingSize = await page
  .locator(".drawer-head h2")
  .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
await page.getByRole("button", { name: "大", exact: true }).click();
const largeHeadingSize = await page
  .locator(".drawer-head h2")
  .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
await page.getByRole("button", { name: "夜晚", exact: true }).click();
const darkModeApplied = await page.evaluate(
  () => document.documentElement.dataset.colorMode === "dark",
);
await page.locator(".help-tip").first().focus();
await page.waitForFunction(() => {
  const tooltip = document.querySelector(".help-tip-content");
  if (!tooltip) return false;
  const style = getComputedStyle(tooltip);
  return style.visibility === "visible" && Number.parseFloat(style.opacity) > 0.9;
});
const tooltipFocusVisible = true;
const fieldOpacityMin = await page.locator(".range-setting input").getAttribute("min");
if (fieldOpacityMin !== "15") {
  throw new Error(`Expected field opacity minimum 15, received ${fieldOpacityMin}`);
}

const themeIds = ["meadow", "blueprint", "terminal", "industrial", "titanium"];
const themeChecks = [];
for (const themeId of themeIds) {
  await page.locator(`.theme-preset[data-theme-id="${themeId}"]`).click();
  for (const mode of ["light", "dark"]) {
    await page.getByRole("button", { name: mode === "light" ? "白天" : "夜晚", exact: true }).click();
    await page.waitForFunction(
      ({ expectedTheme, expectedMode }) =>
        document.documentElement.dataset.theme === expectedTheme &&
        document.documentElement.dataset.colorMode === expectedMode,
      { expectedTheme: themeId, expectedMode: mode },
    );
    const state = await page.evaluate(async () => {
      const root = document.documentElement;
      const rawWallpaper = root.style.getPropertyValue("--theme-wallpaper-image");
      const match = rawWallpaper.match(/url\(["']?(.+?)["']?\)/);
      const wallpaperLoaded = match
        ? await fetch(match[1]).then((response) => response.ok).catch(() => false)
        : rawWallpaper === "none";
      return {
        theme: root.dataset.theme,
        mode: root.dataset.colorMode,
        wallpaperLoaded,
        overflow: root.scrollWidth - window.innerWidth,
      };
    });
    themeChecks.push(state);
    await page.screenshot({
      path: path.join(screenshotDir, `theme-${themeId}-${mode}.png`),
      fullPage: true,
    });
    if (mode === "dark") {
      await page.locator(".settings-drawer .icon-button").click();
      await page.screenshot({
        path: path.join(screenshotDir, `theme-${themeId}-home.png`),
        fullPage: true,
      });
      await page.locator(".header-icon-button").last().click();
      await page.getByRole("tab", { name: "个性化" }).click();
    }
  }
}
const themeCoverageValid =
  themeChecks.length === 10 &&
  themeChecks.every(
    (item) =>
      item.wallpaperLoaded &&
      item.overflow <= 0,
  );
if (!themeCoverageValid) {
  throw new Error(`Theme coverage failed: ${JSON.stringify(themeChecks)}`);
}
await page.locator('.theme-preset[data-theme-id="blueprint"]').click();
if (await page.evaluate(() => document.documentElement.dataset.colorMode !== "dark")) {
  await page.getByRole("button", { name: "夜晚", exact: true }).click();
}
await page.locator(".range-setting input").fill("60");
await page.waitForFunction(
  () => document.documentElement.style.getPropertyValue("--field-opacity") === "0.6",
);
const fieldOpacityApplied = true;
const fileChooserPromise = page.waitForEvent("filechooser");
await page.getByRole("button", { name: "选择壁纸" }).click();
const wallpaperChooser = await fileChooserPromise;
await wallpaperChooser.setFiles(path.resolve("docs/screenshots/workspace.png"));
await page.waitForFunction(
  () => document.documentElement.style.getPropertyValue("--wallpaper-image") !== "none",
);
const wallpaperApplied = await page
  .locator(".wallpaper-preview")
  .evaluate((element) => getComputedStyle(element).backgroundImage !== "none");
await page.waitForTimeout(350);
await page.screenshot({ path: path.join(screenshotDir, "04b-personalization-dark.png"), fullPage: true });

await page.getByRole("tab", { name: "数据" }).click();
const dataSettingsVisible = await page.locator(".data-summary-card").isVisible();
const historyLimitOptions = await page.locator(".data-settings select option").count();
const downloadPromise = page.waitForEvent("download");
await page.getByRole("button", { name: "导出数据" }).click();
const backupDownload = await downloadPromise;
const backupPath = await backupDownload.path();
const exportDownloaded = backupDownload.suggestedFilename().endsWith(".json");
page.once("dialog", (dialog) => dialog.accept());
const importChooserPromise = page.waitForEvent("filechooser");
await page.getByRole("button", { name: "导入数据" }).click();
const importChooser = await importChooserPromise;
await importChooser.setFiles(backupPath);
await page.getByText("已导入 1 条记录。").waitFor();
const importCompleted = true;

await page.getByRole("tab", { name: "更新" }).click();
const updateSettingsVisible = await page.locator(".update-settings-card").isVisible();
await page.locator(".settings-drawer .icon-button").click();

await page.setViewportSize({ width: 390, height: 844 });
await page.reload({ waitUntil: "networkidle" });
const appearancePersistedAfterReload = await page.evaluate(
  () =>
    document.documentElement.dataset.colorMode === "dark" &&
    document.documentElement.style.getPropertyValue("--field-opacity") === "0.6",
);
await page.locator(".header-icon-button").last().click();
await page.getByRole("tab", { name: "个性化" }).click();
const mobileThemeChecks = [];
for (const themeId of themeIds) {
  await page.locator(`.theme-preset[data-theme-id="${themeId}"]`).click();
  await page.waitForFunction(
    (expectedTheme) => document.documentElement.dataset.theme === expectedTheme,
    themeId,
  );
  mobileThemeChecks.push(
    await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    })),
  );
}
const mobileThemeCoverageValid =
  mobileThemeChecks.length === 5 &&
  mobileThemeChecks.every((item) => item.overflow <= 0);
if (!mobileThemeCoverageValid) {
  throw new Error(`Mobile theme coverage failed: ${JSON.stringify(mobileThemeChecks)}`);
}
await page.locator(".settings-drawer .icon-button").click();
await page.locator("textarea").fill(
  "我的 React 页面在手机上导航挤压，帮我修复并优化。",
);
await page.locator(".compile-button").click();
await page.locator(".result-main").waitFor();
const mobileOverflow = await page.evaluate(
  () => document.documentElement.scrollWidth - window.innerWidth,
);
await page.screenshot({ path: path.join(screenshotDir, "05-mobile-result.png"), fullPage: true });

const updatePage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await updatePage.addInitScript(() => {
  let alwaysOnTop = false;
  window.yangouDesktop = {
    getAppInfo: async () => ({ version: "0.3.1", platform: "win32", packaged: true }),
    getAlwaysOnTop: async () => alwaysOnTop,
    setAlwaysOnTop: async (enabled) => {
      alwaysOnTop = enabled === true;
      return alwaysOnTop;
    },
    checkForUpdates: async () => ({
      status: "available",
      currentVersion: "0.3.1",
      latestVersion: "0.3.2",
      releaseUrl:
        "https://github.com/lvhuana2336/vibe-prompt-compiler/releases/tag/v0.3.2",
      downloadUrl:
        "https://github.com/lvhuana2336/vibe-prompt-compiler/releases/download/v0.3.2/YanGou-Setup-0.3.2.exe",
      publishedAt: "2026-11-22T00:00:00Z",
      notes: "新增更新询问弹窗\n展示新版本改动与预计磁盘占用变化\n保留手动检查更新",
      storage: {
        currentBytes: 188_000_000,
        estimatedNextBytes: 196_000_000,
        deltaBytes: 8_000_000,
        installerBytes: 72_000_000,
        estimated: false,
      },
    }),
    openRelease: async () => {},
  };
});
await updatePage.goto(baseUrl, { waitUntil: "networkidle" });
await updatePage.locator(".update-dialog").waitFor();
const autoUpdateDialogVisible = await updatePage.locator(".update-dialog").isVisible();
const updateNotesVisible = (await updatePage.locator(".update-notes").innerText()).includes(
  "更新询问弹窗",
);
const updateStorageVisible = (await updatePage.locator(".storage-comparison").innerText()).includes(
  "更新前",
);
const updateVersionText = await updatePage.locator(".update-version-route").innerText();
const normalizedUpdateVersions =
  !updateVersionText.includes("vv") &&
  updateVersionText.includes("v0.3.1") &&
  updateVersionText.includes("v0.3.2");
await updatePage.waitForTimeout(350);
await updatePage.screenshot({ path: path.join(screenshotDir, "06-update-dialog.png"), fullPage: true });
await updatePage.locator(".update-later-button").click();
const alwaysOnTopButton = updatePage.locator(".always-on-top-button");
await alwaysOnTopButton.waitFor();
const alwaysOnTopVisible = await alwaysOnTopButton.isVisible();
await alwaysOnTopButton.click();
await updatePage.waitForFunction(
  () => document.querySelector(".always-on-top-button")?.getAttribute("aria-pressed") === "true",
);
const alwaysOnTopEnabled = await alwaysOnTopButton.getAttribute("aria-pressed") === "true";
await updatePage.screenshot({
  path: path.join(screenshotDir, "06b-always-on-top.png"),
  fullPage: true,
});
await alwaysOnTopButton.click();
await updatePage.waitForFunction(
  () => document.querySelector(".always-on-top-button")?.getAttribute("aria-pressed") === "false",
);
const alwaysOnTopDisabled = await alwaysOnTopButton.getAttribute("aria-pressed") === "false";
await updatePage.locator(".header-icon-button").last().click();
await updatePage.getByRole("tab", { name: "更新" }).click();
const automaticUpdateToggle = updatePage.getByRole("checkbox", {
  name: /启动时自动检测更新/,
});
const automaticUpdateEnabled = await automaticUpdateToggle.isChecked();
await automaticUpdateToggle.uncheck();
await updatePage.waitForFunction(
  () => {
    const settings = JSON.parse(localStorage.getItem("yangou.user.settings.v1") || "null");
    return (
      localStorage.getItem("yangou.updates.auto.v1") === "false" &&
      settings?.autoCheckUpdates === false
    );
  },
);
const automaticUpdateDisabled = true;
await updatePage.reload({ waitUntil: "networkidle" });
await updatePage.waitForTimeout(1_200);
const automaticUpdateDialogDisabled = (await updatePage.locator(".update-dialog").count()) === 0;
await updatePage.locator(".header-icon-button").last().click();
await updatePage.getByRole("tab", { name: "更新" }).click();
await updatePage
  .getByRole("checkbox", { name: /启动时自动检测更新/ })
  .check();
await updatePage.getByRole("button", { name: "检查更新" }).click();
await updatePage.locator(".update-dialog").waitFor();
const manualUpdateDialogVisible = await updatePage.locator(".update-dialog").isVisible();
await updatePage.locator(".update-dialog-close").click();
await updatePage.locator(".settings-drawer .icon-button").click();

const updateFailurePage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await updateFailurePage.addInitScript(() => {
  window.yangouDesktop = {
    getAppInfo: async () => ({ version: "0.3.1", platform: "win32", packaged: true }),
    checkForUpdates: async () => ({
      status: "error",
      currentVersion: "0.3.1",
      message: "更新服务暂时不可用。",
    }),
    openRelease: async () => {},
  };
});
await updateFailurePage.goto(baseUrl, { waitUntil: "networkidle" });
await updateFailurePage.locator(".update-dialog.is-error").waitFor();
const automaticUpdateFailureVisible = await updateFailurePage
  .locator(".update-dialog.is-error")
  .isVisible();
await updateFailurePage.waitForTimeout(350);
await updateFailurePage.screenshot({
  path: path.join(screenshotDir, "07-update-error.png"),
  fullPage: true,
});

console.log(
  JSON.stringify(
    {
      heading,
      siteFooterCount,
      alwaysOnTopButtonOnWeb,
      compactRadiusValid,
      compactRadiusAudit,
      intentEditorIntegrated,
      intentEditorAudit,
      manifestHref,
      serviceWorkerState,
      creationModeCount,
      artifactOptionsVisible,
      contentCategory,
      contentPromptHasSlides: contentPrompt.includes("演讲备注"),
      contentOverflow,
      resultTitle,
      initialOverflow,
      desktopOverflow,
      mobileOverflow,
      promptLength,
      outputSectionCount,
      outputSubtabCount,
      rippleCount,
      stagedContainsVerification,
      providerCount,
      providerLogoCount,
      providerIconsLoaded,
      providerGridRestOpacity,
      providerGridHoverOpacity,
      providerGridGradient,
      providerGridOrigin,
      settingsTabCount,
      borderPresetCount,
      defaultBorderPreset,
      cardsBorderPresetApplied,
      integratedBorderPresetApplied,
      standardHeadingSize,
      largeHeadingSize,
      darkModeApplied,
      tooltipFocusVisible,
      fieldOpacityMin,
      themeCoverageValid,
      themeChecks,
      fieldOpacityApplied,
      appearancePersistedAfterReload,
      mobileThemeCoverageValid,
      mobileThemeChecks,
      wallpaperApplied,
      dataSettingsVisible,
      historyLimitOptions,
      exportDownloaded,
      importCompleted,
      updateSettingsVisible,
      autoUpdateDialogVisible,
      alwaysOnTopVisible,
      alwaysOnTopEnabled,
      alwaysOnTopDisabled,
      updateNotesVisible,
      updateStorageVisible,
      normalizedUpdateVersions,
      automaticUpdateEnabled,
      automaticUpdateDisabled,
      automaticUpdateDialogDisabled,
      manualUpdateDialogVisible,
      automaticUpdateFailureVisible,
      consoleErrors,
      screenshots: screenshotDir,
    },
    null,
    2,
  ),
);

await browser.close();
