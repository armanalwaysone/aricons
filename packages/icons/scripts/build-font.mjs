import { generateFonts } from "fantasticon";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";

const root = process.cwd();

const styles = [
  {
    input: "regular",
    name: "aricons"
  },
  {
    input: "thin",
    name: "aricons-thin"
  },
  {
    input: "bold",
    name: "aricons-bold"
  }
];

const outputDir = resolve(root, "packages/icons/dist");

await mkdir(outputDir, { recursive: true });

for (const style of styles) {
  await generateFonts({
    inputDir: resolve(root, "svgs", style.input),
    outputDir,
    name: style.name,
    fontTypes: ["woff2"],
    assetTypes: ["json"],
    fontHeight: 1000,
    normalize: true,
    formatOptions: {
      json: {
        indent: 2
      }
    },
    pathOptions: {
      json: resolve(outputDir, `${style.name}-meta.json`)
    }
  });

  console.log(`${style.name} generated successfully`);
}