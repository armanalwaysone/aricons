
import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve(process.cwd(), "packages/icons/dist");
function escapeCssClassName(name) {
  return name.replace(/^[0-9]/, (char) => {
    return `\\${char.charCodeAt(0).toString(16)} `;
  });
}

const styles = [
  {
    name: "regular",
    font: "aricons",
    prefix: "ar"
  },
  {
    name: "solid",
    font: "aricons-solid",
    prefix: "ar-solid"
  }
];

let css = "";

for (const style of styles) {
  const metadata = JSON.parse(
    fs.readFileSync(path.join(distDir, `${style.font}-meta.json`), "utf8")
  );

  css += `@font-face {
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
}

`;

  for (const [name, unicode] of Object.entries(metadata)) {
    css += `.${style.prefix}.${escapeCssClassName(name)}::before {
  content: "\\${Number(unicode).toString(16)}";
}

`;
  }
}

fs.writeFileSync(path.join(distDir, "aricons.css"), css);
fs.writeFileSync(
  path.join(distDir, "aricons.min.css"),
  css.replace(/\s+/g, " ").trim()
);

console.log("Regular and Solid CSS generated successfully.");
