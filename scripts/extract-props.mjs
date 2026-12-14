#!/usr/bin/env node
// Reads @tantuui/react's type definitions and writes every component's props (name, type,
// description, default, and a control kind for the playground) to src/pages/react/props.generated.json.
// Runs before `dev` and `build`, so the docs always match the installed version.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

// The package does not export ./package.json, so read it from node_modules directly
const pkgDir = fileURLToPath(new URL("../node_modules/@tantuui/react/", import.meta.url));
const dts = `${pkgDir}dist/index.d.ts`;
const version = JSON.parse(readFileSync(`${pkgDir}package.json`, "utf8")).version;

const program = ts.createProgram([dts], { strict: true, skipLibCheck: true, jsx: ts.JsxEmit.ReactJSX, types: [] });
const checker = program.getTypeChecker();
const source = program.getSourceFile(dts);
const moduleSymbol = checker.getSymbolAtLocation(source);
// Re-exported names (export * from "./components") are aliases: resolve them to the real symbols
const names = new Map(checker.getExportsOfModule(moduleSymbol).map((s) => [s.getName(), s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s]));

/** Exported value that renders UI: starts with a capital letter and has a <Name>Props type */
const interfaces = new Map([...names].filter(([, s]) => s.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias)));
const components = [...names]
  .filter(([n, s]) => s.flags & ts.SymbolFlags.Value && /^[A-Z]/.test(n))
  .map(([n]) => n)
  .filter((name) => interfaces.has(`${name}Props`));

// Declared in this package (types are split over many files since 0.0.12), not in React's DOM types
const distDir = `${pkgDir}dist/`;
const fromLibrary = (decl) => decl.getSourceFile().fileName.startsWith(distDir);
const clean = (s) => s.replace(/default_\d+\./g, "React.").replace(/\s+/g, " ").trim();

function controlOf(type, typeText) {
  if (/ReactNode|ReactElement|JSX\.Element/.test(typeText) && !/=>/.test(typeText)) return { kind: "node" };
  const parts = type.isUnion() ? type.types : [type];
  const meaningful = parts.filter((t) => !(t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)));
  if (meaningful.length && meaningful.every((t) => t.flags & ts.TypeFlags.BooleanLiteral || t.flags & ts.TypeFlags.Boolean)) return { kind: "boolean" };
  const literals = meaningful.filter((t) => t.isStringLiteral()).map((t) => t.value);
  // Unions like Intent | (string & {}) still offer the named values
  if (literals.length && literals.length >= meaningful.length - 1) return { kind: "enum", options: literals };
  if (meaningful.length === 1 && meaningful[0].flags & ts.TypeFlags.String) return { kind: "string" };
  if (meaningful.length === 1 && meaningful[0].flags & ts.TypeFlags.Number) return { kind: "number" };
  if (meaningful.some((t) => t.getCallSignatures().length)) return { kind: "function" };
  const text = checker.typeToString(type);
  if (/ReactNode|ReactElement/.test(text)) return { kind: "node" };
  return { kind: "other" };
}

function defaultOf(symbol) {
  const tag = symbol.getJsDocTags(checker).find((t) => t.name === "default" || t.name === "defaultValue");
  if (tag) return ts.displayPartsToString(tag.text).trim();
  // Defaults written only in prose ("Defaults to …") stay in the description
  return undefined;
}

const result = {};
for (const name of components) {
  const iface = interfaces.get(`${name}Props`);
  const declared = checker.getDeclaredTypeOfSymbol(iface);
  const props = [];
  for (const p of checker.getPropertiesOfType(declared)) {
    const decls = p.getDeclarations() ?? [];
    // Own props only: inherited HTML attributes (onClick, id, aria-*, ...) are left out
    if (!decls.some(fromLibrary)) continue;
    const decl = decls.find(fromLibrary);
    const type = checker.getTypeOfSymbolAtLocation(p, decl);
    const typeText = decl.type ? clean(decl.type.getText()) : clean(checker.typeToString(type));
    props.push({
      name: p.getName(),
      type: typeText,
      required: !(p.flags & ts.SymbolFlags.Optional),
      description: clean(ts.displayPartsToString(p.getDocumentationComment(checker))),
      default: defaultOf(p),
      ...controlOf(type, typeText),
    });
  }
  // Shared props last, the component's own first
  const shared = new Set(["className", "style", "children", "testId"]);
  props.sort((a, b) => Number(shared.has(a.name)) - Number(shared.has(b.name)));
  const extendsHtml = /extends[^{]*(HTMLAttributes|InputHTMLAttributes|ButtonHTMLAttributes|AnchorHTMLAttributes|LabelHTMLAttributes|SelectHTMLAttributes|TextareaHTMLAttributes)<(\w+)>/.exec(iface.declarations?.[0]?.getText() ?? "");
  result[name] = { props, html: extendsHtml ? extendsHtml[2] : undefined };
}

const out = new URL("../src/pages/react/props.generated.json", import.meta.url);
writeFileSync(out, JSON.stringify({ version, components: result }, null, 2) + "\n");
console.log(`props.generated.json: ${Object.keys(result).length} components, ${Object.values(result).reduce((n, c) => n + c.props.length, 0)} props (@tantuui/react ${version})`);
