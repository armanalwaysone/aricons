
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const packageDir = path.resolve(currentDir, "..");
const distDir = path.join(packageDir, "dist");
const dataPath = path.join(packageDir, "icons-data.json");

const styles = [
  { name: "regular", file: "aricons-meta.json" },
  { name: "solid", file: "aricons-solid-meta.json" }
];

const sourceData = JSON.parse(fs.readFileSync(dataPath, "utf8"));
const catalog = new Map();

for (const style of styles) {
  const filePath = path.join(distDir, style.file);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing metadata file: ${style.file}`);
  }

  const metadata = JSON.parse(fs.readFileSync(filePath, "utf8"));

  for (const [name, unicode] of Object.entries(metadata)) {
    if (!catalog.has(name)) {
      const custom = sourceData.icons?.[name] ?? {};
      const tags = Array.isArray(custom.tags) ? custom.tags : [];

      catalog.set(name, {
        name,
        category: custom.category || "General",
        tags: [...new Set([name, ...tags])],
        unicode: {},
        styles: []
      });
    }

    const icon = catalog.get(name);
    icon.unicode[style.name] = unicode;
    icon.styles.push(style.name);
  }
}

const order = Array.isArray(sourceData.order) ? sourceData.order : [];
const orderIndex = new Map(order.map((name, index) => [name, index]));

const icons = [...catalog.values()].sort((a, b) => {
  const aIndex = orderIndex.get(a.name);
  const bIndex = orderIndex.get(b.name);

  if (aIndex !== undefined && bIndex !== undefined) return aIndex - bIndex;
  if (aIndex !== undefined) return -1;
  if (bIndex !== undefined) return 1;

  return a.name.localeCompare(b.name);
});

const packageJson = JSON.parse(
  fs.readFileSync(path.join(packageDir, "package.json"), "utf8")
);

const result = {
  name: "aricons",
  version: packageJson.version,
  total: icons.length,
  icons
};

const outputPath = path.join(distDir, "icons-meta.json");

fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);

console.log(`Generated ${result.total} icons successfully.`);
console.log(`Output: ${outputPath}`);
