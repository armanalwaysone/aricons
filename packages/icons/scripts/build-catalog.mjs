
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(currentDir, "../dist");

const styles = [
  {
    name: "regular",
    file: "aricons-meta.json"
  },
  {
    name: "thin",
    file: "aricons-thin-meta.json"
  },
  {
    name: "bold",
    file: "aricons-bold-meta.json"
  }
];

const catalog = {};

for (const style of styles) {
  const filePath = path.join(distDir, style.file);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing metadata file: ${style.file}`);
  }

  const metadata = JSON.parse(
    fs.readFileSync(filePath, "utf8")
  );

  for (const [name, unicode] of Object.entries(metadata)) {
    if (!catalog[name]) {
      catalog[name] = {
        name,
        category: "General",
        tags: [name],
        unicode: {},
        styles: []
      };
    }

    catalog[name].unicode[style.name] = unicode;
    catalog[name].styles.push(style.name);
  }
}

const result = {
  name: "aricons",
  version: "1.0.0",
  total: Object.keys(catalog).length,
  icons: Object.values(catalog).sort((a, b) =>
    a.name.localeCompare(b.name)
  )
};

const outputPath = path.join(distDir, "icons-meta.json");

fs.writeFileSync(
  outputPath,
  JSON.stringify(result, null, 2) + "\n"
);

console.log(`Generated ${result.total} icons successfully.`);
console.log(`Output: ${outputPath}`);
