import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagesRoot = path.join(root, "templates", "pages");
const outputRoot = path.join(root, "dist");
const headerTemplate = await readFile(path.join(root, "partials", "header.html"), "utf8");
const footerTemplate = await readFile(path.join(root, "partials", "footer.html"), "utf8");

if (!outputRoot.startsWith(`${root}${path.sep}`)) {
  throw new Error("Refusing to clear a build directory outside the project root.");
}
await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });

for (const publicFile of ["app.js", "calculator-page.js", "pages.css", "robots.txt", "site.js", "styles.css"]) {
  await cp(path.join(root, publicFile), path.join(outputRoot, publicFile));
}
await cp(path.join(root, "assets"), path.join(outputRoot, "assets"), { recursive: true });

async function findHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory() ? findHtmlFiles(entryPath) : entry.name.endsWith(".html") ? [entryPath] : [];
  }));
  return files.flat();
}

function renderPartial(template, values) {
  return template.replace(/\{\{(prefix|homeHref|homeCurrent)\}\}/g, (_, key) => values[key]);
}

const pageFiles = await findHtmlFiles(pagesRoot);
if (pageFiles.length === 0) throw new Error("No page templates found under templates/pages.");

for (const pageFile of pageFiles) {
  const relativePage = path.relative(pagesRoot, pageFile);
  const relativeDirectory = path.dirname(relativePage);
  const depth = relativeDirectory === "." ? 0 : relativeDirectory.split(path.sep).length;
  const prefix = "../".repeat(depth);
  const values = {
    prefix,
    homeHref: relativePage === "index.html" ? "#home" : `${prefix}index.html#home`,
    homeCurrent: relativePage === "index.html" ? ' aria-current="page"' : "",
  };
  let html = await readFile(pageFile, "utf8");

  for (const [marker, partial] of [
    ["<!-- SITE_HEADER -->", renderPartial(headerTemplate, values)],
    ["<!-- SITE_FOOTER -->", renderPartial(footerTemplate, values)],
  ]) {
    const occurrences = html.split(marker).length - 1;
    if (occurrences !== 1) {
      throw new Error(`${relativePage} must contain exactly one ${marker} marker; found ${occurrences}.`);
    }
    html = html.replace(marker, partial);
  }

  const outputFile = path.join(root, relativePage);
  const deployFile = path.join(outputRoot, relativePage);
  await writeFile(outputFile, html, "utf8");
  await mkdir(path.dirname(deployFile), { recursive: true });
  await writeFile(deployFile, html, "utf8");
  console.log(`Built ${relativePage}`);
}
