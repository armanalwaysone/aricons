import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import CleanCSS from "clean-css";

const root = process.cwd();
const dist = resolve(root, "packages/icons/dist");

const styles = [
  {
    prefix: "ar",
    font: "aricons",
    meta: "aricons-meta.json"
  },
  {
    prefix: "ar-thin",
    font: "aricons-thin",
    meta: "aricons-thin-meta.json"
  },
  {
    prefix: "ar-bold",
    font: "aricons-bold",
    meta: "aricons-bold-meta.json"
  }
];

const rules = [];

for (const style of styles) {
  const metadata = JSON.parse(
    await readFile(resolve(dist, style.meta), "utf8")
  );

  rules.push(`
@font-face {
  font-family: "${style.font}";
  src: url("./${style.font}.woff2") format("woff2");
  font-weight: normal;
  font-style: normal;
  font-display: block;
}

.${style.prefix} {
  font-family: "${style.font}";
  font-style: normal;
  font-weight: normal;
  line-height: 1;
  display: inline-block;
  vertical-align: middle;
  speak: none;
}

.${style.prefix}::before {
  display: inline-block;
}
`);

  for (const [name, codepoint] of Object.entries(metadata)) {
    const hex = Number(codepoint).toString(16);

    rules.push(`
.${style.prefix}.${name}::before {
  content: "\\${hex}";
}
`);
  }
}

const base = `
.ar,
.ar-thin,
.ar-bold {
  box-sizing: border-box;
  text-decoration: none;
  text-transform: none;
  font-variant: normal;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
`;

const css = base + rules.join("\n");

const minified = new CleanCSS({
  level: 2
}).minify(css);

if (minified.errors.length) {
  throw new Error(minified.errors.join("\n"));
}

await writeFile(resolve(dist, "aricons.css"), css);
await writeFile(resolve(dist, "aricons.min.css"), minified.styles);

console.log("aricons.css generated successfully");
console.log("aricons.min.css generated successfully");