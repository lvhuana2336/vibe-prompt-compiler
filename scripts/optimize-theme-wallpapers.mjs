import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const inputDir = path.resolve("public/theme-wallpapers");
const themes = ["blueprint", "terminal", "industrial", "titanium"];

const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
const page = await browser.newPage();

for (const theme of themes) {
  const inputPath = path.join(inputDir, `${theme}.jpg`);
  const outputPath = path.join(inputDir, `${theme}.webp`);
  const source = await fs.readFile(inputPath);
  const dataUrl = `data:image/png;base64,${source.toString("base64")}`;
  const webp = await page.evaluate(async ({ sourceUrl }) => {
    const image = new Image();
    image.src = sourceUrl;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const context = canvas.getContext("2d");
    const inset = 0.15;
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      image,
      Math.round(image.naturalWidth * inset),
      Math.round(image.naturalHeight * inset),
      Math.round(image.naturalWidth * (1 - inset * 2)),
      Math.round(image.naturalHeight * (1 - inset * 2)),
      0,
      0,
      canvas.width,
      canvas.height,
    );
    return canvas.toDataURL("image/webp", 0.84);
  }, { sourceUrl: dataUrl });

  await fs.writeFile(outputPath, Buffer.from(webp.split(",")[1], "base64"));
  console.log(outputPath);
}

await browser.close();
