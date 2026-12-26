// Generates compact TypeScript type blocks for the explainer's YAML format from the JSON Schemas of
// @lernapps/app-templates (without prose descriptions) and writes them between markers into the Markdown references
// of the explainer and question skills. The JSON Schemas stay the single source of truth; agents read only the
// Markdown references and validate via the build or local validator instead of loading 100+ kB of raw JSON Schema.
//
//   node scripts/schema-refs.ts           rewrite all marked schema blocks in the skill references
//   node scripts/schema-refs.ts --check   exit 1 if any block is stale or any explainer block type is uncovered
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const require = createRequire(import.meta.url);
const TEMPLATES_DIR = dirname(require.resolve("@lernapps/app-templates/package.json"));

interface JsonSchema {
  $id?: string;
  $ref?: string;
  $defs?: Record<string, JsonSchema>;
  type?: string | string[];
  const?: unknown;
  enum?: unknown[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  dependentRequired?: Record<string, string[]>;
  additionalProperties?: boolean | JsonSchema;
  unevaluatedProperties?: boolean;
  items?: JsonSchema;
  minItems?: number;
  maxItems?: number;
  uniqueItems?: boolean;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  minLength?: number;
  maxLength?: number;
  minProperties?: number;
  maxProperties?: number;
  pattern?: string;
  allOf?: JsonSchema[];
  oneOf?: JsonSchema[];
  anyOf?: JsonSchema[];
  if?: JsonSchema;
  then?: JsonSchema;
  not?: JsonSchema;
}

interface SchemaRegistry {
  byId: Record<string, JsonSchema>;
  v1: JsonSchema;
  v2: JsonSchema;
  blocks: JsonSchema;
  question: JsonSchema;
  text: JsonSchema;
}

function readJson(relPath: string): JsonSchema {
  return JSON.parse(readFileSync(resolve(TEMPLATES_DIR, relPath), "utf8")) as JsonSchema;
}

export function loadSchemas(): SchemaRegistry {
  const v1 = readJson("runtime/explainer/explainer.v1.schema.json");
  const v2 = readJson("runtime/explainer/explainer.v2.schema.json");
  const blocks = readJson("runtime/shared/blocks/blocks.v1.schema.json");
  const question = readJson("runtime/shared/questions/question.v1.schema.json");
  const text = readJson("runtime/shared/text/text.v1.schema.json");
  const byId: Record<string, JsonSchema> = {};
  for (const s of [v1, v2, blocks, question, text]) {
    if (s.$id) byId[s.$id] = s;
  }
  return { byId, v1, v2, blocks, question, text };
}

/** Short PascalCase alias names for referenced schema definitions. */
const REF_ALIASES: Readonly<Record<string, string>> = {
  "urn:lernapps:schema:text.v1#/$defs/text": "Text",
  "urn:lernapps:schema:text.v1#/$defs/markdown": "Markdown",
  "urn:lernapps:schema:blocks.v1#/$defs/latex": "Latex",
  "urn:lernapps:schema:blocks.v1#/$defs/image": "Image",
  "urn:lernapps:schema:blocks.v1#/$defs/imageFile": "ImageFile",
  "urn:lernapps:schema:blocks.v1#/$defs/drawing": "Drawing",
  "urn:lernapps:schema:blocks.v1#/$defs/materialBlock": "MaterialBlock",
  "urn:lernapps:schema:question.v1#/$defs/link": "Link",
  "urn:lernapps:schema:question.v1#/$defs/address": "Address",
  "urn:lernapps:schema:question.v1#/$defs/examples": "Examples",
  "urn:lernapps:schema:question.v1#/$defs/exampleAnswer": "ExampleAnswer",
  "urn:lernapps:schema:explainer.v1#/$defs/id": "Id",
  "urn:lernapps:schema:explainer.v1#/$defs/text": "Text",
  "urn:lernapps:schema:explainer.v1#/$defs/markdown": "Markdown",
  "urn:lernapps:schema:explainer.v1#/$defs/latex": "Latex",
  "urn:lernapps:schema:explainer.v1#/$defs/image": "Image",
  "urn:lernapps:schema:explainer.v1#/$defs/source": "Source",
  "urn:lernapps:schema:explainer.v1#/$defs/blocks": "Block[]",
  "urn:lernapps:schema:explainer.v1#/$defs/block": "Block",
  "urn:lernapps:schema:explainer.v1#/$defs/event": "Event",
  "urn:lernapps:schema:explainer.v1#/$defs/dataValue": "DataValue",
  "urn:lernapps:schema:explainer.v1#/$defs/expression": "Expression",
  "urn:lernapps:schema:explainer.v1#/$defs/literal": "Literal",
  "urn:lernapps:schema:explainer.v1#/$defs/list": "List",
  "urn:lernapps:schema:explainer.v1#/$defs/arbitrary": "Arbitrary",
  "urn:lernapps:schema:explainer.v1#/$defs/numberCompare": "NumberCompare",
  "urn:lernapps:schema:explainer.v1#/$defs/compare": "Compare",
  "urn:lernapps:schema:explainer.v1#/$defs/openTaskPoint": "OpenTaskPoint",
  "urn:lernapps:schema:explainer.v1#/$defs/languageCode": "Lang",
  "urn:lernapps:schema:explainer.v1#/$defs/languageItem": "LanguageItem",
  "urn:lernapps:schema:explainer.v1#/$defs/vocabularyEntry": "VocabularyEntry",
  "urn:lernapps:schema:explainer.v1#/$defs/vocabularyForms": "VocabularyForms",
  "urn:lernapps:schema:explainer.v1#/$defs/componentExample": "ComponentExample",
  "urn:lernapps:schema:explainer.v1#/$defs/selfAssessment": "SelfAssessment",
  "urn:lernapps:schema:explainer.v2#/$defs/id": "Id",
  "urn:lernapps:schema:explainer.v2#/$defs/strand": "Strand",
  "urn:lernapps:schema:explainer.v2#/$defs/subject": "Subject",
  "urn:lernapps:schema:explainer.v2#/$defs/competency": "Competency",
};

/**
 * Definitions that an object takes in whole (`allOf: [{ $ref }]`) and that are written once as their own type: the
 * object then reads `{ … } & Name`, with the fields it requires of them in a comment, instead of repeating each field.
 */
const SHARED_PARTS: Readonly<Record<string, string>> = {
  "urn:lernapps:schema:blocks.v1#/$defs/credit": "Credit",
};

function canonicalRef(ref: string, currentId: string): string {
  if (ref.startsWith("#")) return `${currentId}${ref}`;
  return ref;
}

function resolveRef(reg: SchemaRegistry, ref: string, currentId: string): { schema: JsonSchema; scopeId: string } {
  const full = canonicalRef(ref, currentId);
  const [targetId = currentId, fragment = ""] = full.split("#");
  const doc = reg.byId[targetId];
  if (!doc) throw new Error(`Unknown schema ref: ${full}`);
  const parts = fragment.replace(/^\//, "").split("/").filter(Boolean);
  let node: unknown = doc;
  for (const part of parts) {
    if (typeof node !== "object" || node === null) throw new Error(`Broken ref path: ${full}`);
    node = (node as Record<string, unknown>)[part];
  }
  if (typeof node !== "object" || node === null) throw new Error(`Missing ref target: ${full}`);
  return { schema: node as JsonSchema, scopeId: targetId };
}

function formatLiteral(value: unknown): string {
  return JSON.stringify(value);
}

function formatPattern(pattern: string): string {
  if (pattern === "^[a-z0-9]+(-[a-z0-9]+)*$") return "id";
  if (pattern === "^(none|[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*)$") return '"<subject>/<strand>" | "none"';
  if (pattern === "^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$") return '"<subject>/<competency>"';
  if (pattern.startsWith("^/[a-z0-9]+") && pattern.includes("/#[a-z0-9]+")) return '"/<chapter>/<page>/#<id>"';
  if (pattern === "^https://[^\\s]+$" || pattern === "^https?://\\S+$") return "https://...";
  if (pattern === "^[a-z]{2}$") return "2-letter code";
  if (pattern === "^[A-Za-z0-9_-]{11}$") return "11-char YouTube id";
  if (pattern === "^[a-z0-9]+(-[a-z0-9]+)*\\.mp3$") return "<id>.mp3";
  if (pattern === "^[A-Z][A-Za-z0-9]*$") return "PascalCase";
  if (pattern === "^-?\\d{1,4}(-\\d{2}(-\\d{2})?)?$") return "YYYY[-MM[-DD]]";
  return `/${pattern}/`;
}

function rangeNote(schema: JsonSchema): string {
  const parts: string[] = [];
  if (schema.minItems !== undefined || schema.maxItems !== undefined) {
    if (schema.minItems !== undefined && schema.maxItems !== undefined) {
      parts.push(
        schema.minItems === schema.maxItems ? `len ${schema.minItems}` : `${schema.minItems}..${schema.maxItems}`,
      );
    } else if (schema.minItems !== undefined) {
      parts.push(`${schema.minItems}+`);
    } else if (schema.maxItems !== undefined) {
      parts.push(`..${schema.maxItems}`);
    }
  }
  if (schema.uniqueItems) parts.push("unique");
  if (schema.minimum !== undefined || schema.maximum !== undefined || schema.exclusiveMinimum !== undefined) {
    const lo =
      schema.exclusiveMinimum !== undefined
        ? `>${schema.exclusiveMinimum}`
        : schema.minimum !== undefined
          ? String(schema.minimum)
          : "";
    const hi = schema.maximum !== undefined ? String(schema.maximum) : "";
    if (lo && hi) parts.push(`${lo}..${hi}`);
    else if (lo) parts.push(lo.startsWith(">") ? lo : `>=${lo}`);
    else if (hi) parts.push(`<=${hi}`);
  }
  if (schema.minLength !== undefined && schema.maxLength !== undefined) {
    parts.push(`${schema.minLength}..${schema.maxLength} chars`);
  } else if (schema.maxLength !== undefined) {
    parts.push(`<=${schema.maxLength} chars`);
  }
  if (schema.pattern && schema.pattern !== "\\S") {
    parts.push(formatPattern(schema.pattern));
  }
  return parts.length > 0 ? ` /* ${parts.join(", ")} */` : "";
}

interface MergedObject {
  properties: Record<string, { schema: JsonSchema; scopeId: string }>;
  required: Set<string>;
  dependentRequired: Record<string, string[]>;
  additionalProperties: boolean | JsonSchema | undefined;
  branches: { ifSchema: JsonSchema; thenSchema: JsonSchema; scopeId: string }[];
  /** Shared parts (SHARED_PARTS) the object takes in whole, as their type names with the fields it requires of them. */
  parts: { name: string; required: string[] }[];
}

function mergeObject(reg: SchemaRegistry, schema: JsonSchema, scopeId: string, includeBranches = true): MergedObject {
  const properties: Record<string, { schema: JsonSchema; scopeId: string }> = {};
  const required = new Set<string>();
  const dependentRequired: Record<string, string[]> = {};
  const branches: { ifSchema: JsonSchema; thenSchema: JsonSchema; scopeId: string }[] = [];
  const sharedParts: { name: string; fields: string[] }[] = [];
  let additionalProperties: boolean | JsonSchema | undefined = schema.additionalProperties;

  const collect = (node: JsonSchema, scope: string): void => {
    if (node.$ref) {
      const target = resolveRef(reg, node.$ref, scope);
      collect(target.schema, target.scopeId);
    }
    for (const req of node.required ?? []) required.add(req);
    for (const [k, v] of Object.entries(node.properties ?? {})) {
      properties[k] = { schema: v, scopeId: scope };
    }
    for (const [k, deps] of Object.entries(node.dependentRequired ?? {})) {
      dependentRequired[k] = [...new Set([...(dependentRequired[k] ?? []), ...deps])];
    }
    if (node.additionalProperties !== undefined) additionalProperties = node.additionalProperties;
    for (const part of node.allOf ?? []) {
      const shared = part.$ref ? SHARED_PARTS[canonicalRef(part.$ref, scope)] : undefined;
      if (shared && part.$ref) {
        const target = resolveRef(reg, part.$ref, scope);
        sharedParts.push({ name: shared, fields: Object.keys(target.schema.properties ?? {}) });
      } else if (part.if && part.then) {
        if (includeBranches) branches.push({ ifSchema: part.if, thenSchema: part.then, scopeId: scope });
      } else {
        collect(part, scope);
      }
    }
  };

  collect(schema, scopeId);
  const parts = sharedParts.map(({ name, fields }) => ({ name, required: fields.filter((f) => required.has(f)) }));
  for (const { required: fields } of parts) for (const field of fields) required.delete(field);
  return { properties, required, dependentRequired, additionalProperties, branches, parts };
}

function renderType(reg: SchemaRegistry, schema: JsonSchema, scopeId: string, indent = 0): string {
  if (schema.$ref) {
    const full = canonicalRef(schema.$ref, scopeId);
    const alias = REF_ALIASES[full];
    if (alias) return alias;
    const target = resolveRef(reg, schema.$ref, scopeId);
    return renderType(reg, target.schema, target.scopeId, indent);
  }
  if (schema.const !== undefined) return formatLiteral(schema.const);
  if (schema.enum) return schema.enum.map(formatLiteral).join(" | ");

  if (schema.oneOf) {
    return schema.oneOf.map((part) => renderType(reg, part, scopeId, indent)).join(" | ");
  }
  if (schema.anyOf) {
    return schema.anyOf.map((part) => renderType(reg, part, scopeId, indent)).join(" | ");
  }

  if (Array.isArray(schema.type)) {
    const types = schema.type.map((t) => {
      if (t === "string") {
        if (schema.pattern && /^\^\([^)]+\)\$$/.test(schema.pattern)) {
          return schema.pattern
            .slice(2, -2)
            .split("|")
            .map((v) => formatLiteral(v))
            .join(" | ");
        }
        return "string";
      }
      if (t === "integer" || t === "number") return "number";
      if (t === "boolean") return "boolean";
      if (t === "array") {
        const item = schema.items ? renderType(reg, schema.items, scopeId, indent) : "unknown";
        const wrapped = item.includes(" | ") ? `(${item})` : item;
        const arrayBounds: JsonSchema = {};
        if (schema.minItems !== undefined) arrayBounds.minItems = schema.minItems;
        if (schema.maxItems !== undefined) arrayBounds.maxItems = schema.maxItems;
        if (schema.uniqueItems !== undefined) arrayBounds.uniqueItems = schema.uniqueItems;
        return `${wrapped}[]${rangeNote(arrayBounds)}`;
      }
      if (t === "object") {
        return renderObjectBody(reg, { ...schema, type: "object" }, scopeId, indent);
      }
      return t;
    });
    return types.join(" | ");
  }

  if (schema.type === "string") return `string${rangeNote(schema)}`;
  if (schema.type === "integer" || schema.type === "number") return `number${rangeNote(schema)}`;
  if (schema.type === "boolean") return "boolean";
  if (schema.type === "array") {
    if (schema.minItems === 2 && schema.maxItems === 2 && schema.items) {
      const item = renderType(reg, schema.items, scopeId, indent);
      return `[${item}, ${item}]`;
    }
    const item = schema.items ? renderType(reg, schema.items, scopeId, indent) : "unknown";
    const wrapped = item.includes(" | ") || item.includes("\n") || item.includes("/*") ? `(${item})` : item;
    return `${wrapped}[]${rangeNote(schema)}`;
  }

  if (schema.type === "object" || schema.properties || schema.allOf) {
    return renderObjectBody(reg, schema, scopeId, indent);
  }

  return "unknown";
}

function renderObjectBody(
  reg: SchemaRegistry,
  schema: JsonSchema,
  scopeId: string,
  indent: number,
  extraFields?: Record<string, string>,
  includeBranches = true,
): string {
  const merged = mergeObject(reg, schema, scopeId, includeBranches);

  // Discriminated union via if/then on a single discriminator property (e.g. `drawing.kind`)
  if (merged.branches.length > 0 && Object.keys(merged.properties).length === 1) {
    const discKey = Object.keys(merged.properties)[0]!;
    const unionParts = merged.branches.map((branch) => {
      const discConst = branch.ifSchema.properties?.[discKey]?.const;
      const branchMerged = mergeObject(reg, branch.thenSchema, branch.scopeId, false);
      const entries: string[] = [];
      if (discConst !== undefined) entries.push(`${discKey}: ${formatLiteral(discConst)}`);
      for (const [k, { schema: propSchema, scopeId: propScope }] of Object.entries(branchMerged.properties)) {
        const opt = branchMerged.required.has(k) ? "" : "?";
        entries.push(`${k}${opt}: ${renderType(reg, propSchema, propScope, indent)}`);
      }
      return `{ ${entries.join("; ")} }`;
    });
    return unionParts.join(" | ");
  }

  const propEntries = Object.entries(merged.properties);
  if (propEntries.length === 0 && !extraFields) {
    if (typeof merged.additionalProperties === "object" && merged.additionalProperties !== null) {
      const valType = renderType(reg, merged.additionalProperties, scopeId, indent);
      return `Record<string, ${valType}>`;
    }
    return "Record<string, unknown>";
  }

  const pad = " ".repeat(indent + 2);
  const closePad = " ".repeat(indent);
  const lines: string[] = [];

  for (const [k, v] of Object.entries(extraFields ?? {})) {
    lines.push(`${k}: ${v}`);
  }
  for (const [k, { schema: propSchema, scopeId: propScope }] of propEntries) {
    const opt = merged.required.has(k) ? "" : "?";
    const rendered = renderType(reg, propSchema, propScope, indent + 2);
    const depNote = merged.dependentRequired[k] ? ` /* requires ${merged.dependentRequired[k]!.join(", ")} */` : "";
    lines.push(`${k}${opt}: ${rendered}${depNote}`);
  }
  if (typeof merged.additionalProperties === "object" && merged.additionalProperties !== null) {
    const valType = renderType(reg, merged.additionalProperties, scopeId, indent + 2);
    lines.push(`[key: string]: ${valType}`);
  }

  const shared = merged.parts
    .map(({ name, required }) => ` & ${name}${required.length > 0 ? ` /* ${required.join(", ")} required */` : ""}`)
    .join("");
  // Keep short flat objects on one line for compactness
  const singleLine = `{ ${lines.join("; ")} }`;
  if (!singleLine.includes("\n") && singleLine.length <= 128) {
    return singleLine + shared;
  }
  return `{\n${lines.map((l) => `${pad}${l}`).join("\n")}\n${closePad}}${shared}`;
}

function renderDef(
  reg: SchemaRegistry,
  doc: JsonSchema,
  defName: string,
  tsName: string,
  extraFields?: Record<string, string>,
  options: { includeBranches?: boolean } = {},
): string {
  const def = doc.$defs?.[defName];
  if (!def) throw new Error(`Schema ${doc.$id} has no $defs/${defName}`);
  const scopeId = doc.$id ?? "";
  const body =
    extraFields || options.includeBranches === false
      ? renderObjectBody(reg, def, scopeId, 0, extraFields, options.includeBranches ?? true)
      : renderType(reg, def, scopeId, 0);
  return `type ${tsName} = ${body}`;
}

/** Renders a block type from explainer.v1.schema.json with its `type: "<blockType>"` discriminator included. */
function renderBlockDef(
  reg: SchemaRegistry,
  doc: JsonSchema,
  defName: string,
  tsName: string,
  blockType: string | string[],
): string {
  const typeExpr = Array.isArray(blockType) ? blockType.map(formatLiteral).join(" | ") : formatLiteral(blockType);
  return renderDef(reg, doc, defName, tsName, { type: typeExpr });
}

export interface SchemaSection {
  id: string;
  file: string;
  blockTypes: readonly string[];
  render: (reg: SchemaRegistry) => string;
}

export const SECTIONS: readonly SchemaSection[] = [
  {
    id: "structure-v1",
    file: "skills/archetypes/lernapps-explainer/references/structure.md",
    blockTypes: [],
    render: (reg) =>
      [
        renderDef(reg, reg.v1, "source", "Source"),
        renderDef(reg, reg.v1, "app", "App"),
        renderDef(reg, reg.v1, "chapter", "Chapter"),
        renderDef(reg, reg.v1, "page", "Page"),
        renderDef(reg, reg.v1, "dataValue", "DataValue"),
        renderDef(reg, reg.v1, "data", "DataFile"),
      ].join("\n"),
  },
  {
    id: "structure-v2",
    file: "skills/archetypes/lernapps-explainer/references/structure.md",
    blockTypes: [],
    render: (reg) => {
      const v1AppKeys = new Set(Object.keys(reg.v1.$defs?.["app"]?.properties ?? {}));
      const v1PageKeys = new Set(Object.keys(reg.v1.$defs?.["page"]?.properties ?? {}));
      const v2App = reg.v2.$defs?.["app"];
      const v2Page = reg.v2.$defs?.["page"];
      if (!v2App?.properties || !v2Page?.properties) throw new Error("explainer.v2 missing app/page");
      const v2AppExtra: JsonSchema = {
        type: "object",
        required: (v2App.required ?? []).filter((k) => !v1AppKeys.has(k)),
        properties: Object.fromEntries(Object.entries(v2App.properties).filter(([k]) => !v1AppKeys.has(k))),
      };
      const v2PageExtra: JsonSchema = {
        type: "object",
        required: (v2Page.required ?? []).filter((k) => !v1PageKeys.has(k)),
        properties: Object.fromEntries(Object.entries(v2Page.properties).filter(([k]) => !v1PageKeys.has(k))),
      };
      const v2Scope = reg.v2.$id ?? "";
      return [
        renderDef(reg, reg.v2, "strand", "Strand"),
        renderDef(reg, reg.v2, "subject", "Subject"),
        renderDef(reg, reg.v2, "competency", "Competency"),
        `type AppV2 = App & ${renderObjectBody(reg, v2AppExtra, v2Scope, 0)} // strand OR subject (not both)`,
        `type PageV2 = Page & ${renderObjectBody(reg, v2PageExtra, v2Scope, 0)} // competencies OR recap (not both)`,
      ].join("\n");
    },
  },
  {
    id: "blocks",
    file: "skills/archetypes/lernapps-explainer/references/blocks.md",
    blockTypes: [
      "section",
      "text",
      "formula",
      "figure",
      "labelled-figure",
      "table",
      "timeline",
      "definition",
      "quote",
      "code",
      "video",
      "example",
      "note",
      "self-test",
    ],
    render: (reg) =>
      [
        "type Text = string | Record<Lang, string> // string if only [de], else map per language",
        "type Markdown = string | Record<Lang, string>",
        "type ImageFile = string // images/<id>.(svg|png|jpg|webp)",
        "type Image = ImageFile | Record<Lang, ImageFile>",
        renderBlockDef(reg, reg.v1, "section", "Section", "section"),
        renderBlockDef(reg, reg.blocks, "textBlock", "TextBlock", "text"),
        renderBlockDef(reg, reg.blocks, "formula", "Formula", "formula"),
        renderDef(reg, reg.blocks, "drawing", "Drawing"),
        renderDef(reg, reg.blocks, "credit", "Credit"),
        renderBlockDef(reg, reg.blocks, "figure", "Figure", "figure"),
        renderBlockDef(reg, reg.blocks, "labelledFigure", "LabelledFigure", "labelled-figure"),
        renderBlockDef(reg, reg.blocks, "table", "Table", "table"),
        renderDef(reg, reg.v1, "event", "Event"),
        renderBlockDef(reg, reg.v1, "timeline", "Timeline", "timeline"),
        renderBlockDef(reg, reg.v1, "definition", "Definition", "definition"),
        renderBlockDef(reg, reg.blocks, "quote", "Quote", "quote"),
        renderBlockDef(reg, reg.blocks, "code", "Code", "code"),
        renderBlockDef(reg, reg.v1, "video", "Video", "video"),
        renderBlockDef(reg, reg.v1, "box", "Box", ["example", "note"]),
        renderBlockDef(reg, reg.v1, "selfTest", "SelfTest", "self-test"),
      ].join("\n"),
  },
  {
    id: "exercises",
    file: "skills/archetypes/lernapps-explainer/references/exercises.md",
    blockTypes: ["generated", "open-task"],
    render: (reg) =>
      [
        renderDef(reg, reg.v1, "literal", "Literal"),
        renderDef(reg, reg.v1, "list", "List"),
        renderDef(reg, reg.v1, "arbitrary", "Arbitrary"),
        renderDef(reg, reg.v1, "numberCompare", "NumberCompare"),
        renderDef(reg, reg.v1, "compare", "Compare"),
        renderBlockDef(reg, reg.v1, "generated", "Generated", "generated"),
        renderDef(reg, reg.v1, "openTaskPoint", "OpenTaskPoint"),
        renderBlockDef(reg, reg.v1, "openTask", "OpenTask", "open-task"),
      ].join("\n"),
  },
  {
    id: "language-tasks",
    file: "skills/archetypes/lernapps-explainer/references/language-tasks.md",
    blockTypes: ["language-task", "vocabulary", "speaking-task"],
    render: (reg) =>
      [
        renderDef(reg, reg.v1, "languageItem", "LanguageItem"),
        renderBlockDef(reg, reg.v1, "languageTask", "LanguageTask", "language-task"),
        renderDef(reg, reg.v1, "vocabularyForms", "VocabularyForms"),
        renderDef(reg, reg.v1, "vocabularyEntry", "VocabularyEntry"),
        renderBlockDef(reg, reg.v1, "vocabulary", "Vocabulary", "vocabulary"),
        renderBlockDef(reg, reg.v1, "speakingTask", "SpeakingTask", "speaking-task"),
      ].join("\n"),
  },
  {
    id: "components",
    file: "skills/archetypes/lernapps-explainer/references/components.md",
    blockTypes: ["vue-component"],
    render: (reg) =>
      [
        renderDef(reg, reg.v1, "componentExample", "ComponentExample"),
        renderBlockDef(reg, reg.v1, "vueComponent", "VueComponent", "vue-component"),
      ].join("\n"),
  },
  {
    id: "self-assessment",
    file: "skills/archetypes/lernapps-explainer-self-assessment/SKILL.md",
    blockTypes: [],
    render: (reg) => renderDef(reg, reg.v1, "selfAssessment", "SelfAssessment"),
  },
  {
    id: "question-types",
    file: "skills/content/lernapps-content-questions/references/question-types.md",
    blockTypes: ["single-choice", "multiple-choice", "true-false", "number", "ordering", "matching", "categorization"],
    render: (reg) => {
      const qBlock = (defName: string, tsName: string, blockType: string | string[]): string =>
        renderBlockDef(reg, reg.question, defName, tsName, blockType).replace(" = ", " = QuestionBase & ");
      return [
        renderDef(reg, reg.question, "address", "Address"),
        renderDef(reg, reg.question, "link", "Link"),
        renderDef(reg, reg.question, "exampleAnswer", "ExampleAnswer"),
        renderDef(reg, reg.question, "examples", "Examples"),
        "type MaterialBlock = TextBlock | Formula | Figure | LabelledFigure | Table | Quote | Code",
        renderDef(reg, reg.question, "question", "QuestionBase", undefined, { includeBranches: false }),
        qBlock("choice", "Choice", ["single-choice", "multiple-choice"]),
        qBlock("trueFalse", "TrueFalse", "true-false"),
        qBlock("number", "NumberQuestion", "number"),
        qBlock("ordering", "Ordering", "ordering"),
        qBlock("matching", "Matching", "matching"),
        qBlock("categorization", "Categorization", "categorization"),
      ].join("\n");
    },
  },
];

export const markerBegin = (id: string): string => `<!-- schema: ${id} (written by scripts/schema-refs.ts) -->`;
export const markerEnd = (id: string): string => `<!-- end of schema: ${id} -->`;

export function renderBlock(section: SchemaSection, reg = loadSchemas()): string {
  return [markerBegin(section.id), "", "```ts", section.render(reg), "```", "", markerEnd(section.id)].join("\n");
}

/** Replaces the marked block for `section` in `markdown`; throws if markers are missing. */
export function withSchemaSection(markdown: string, section: SchemaSection, reg = loadSchemas()): string {
  const begin = markerBegin(section.id);
  const end = markerEnd(section.id);
  const start = markdown.indexOf(begin);
  const stop = markdown.indexOf(end);
  if (start < 0 || stop < start) {
    throw new Error(`${section.file} has no markers ${begin} … ${end}`);
  }
  return markdown.slice(0, start) + renderBlock(section, reg) + markdown.slice(stop + end.length);
}

/** Every block type declared in explainer.v1.schema.json ($defs/block) not covered by SECTIONS. */
export function uncoveredBlockTypes(reg = loadSchemas()): string[] {
  const all = (reg.v1.$defs?.["block"]?.properties?.["type"]?.enum ?? []) as string[];
  const covered = new Set(SECTIONS.flatMap((s) => s.blockTypes));
  return all.filter((t) => !covered.has(t));
}

/** Rewrites all target Markdown files (or checks them when `checkOnly` is true); returns list of stale files. */
export function syncSchemaRefs(checkOnly: boolean, reg = loadSchemas()): string[] {
  const missing = uncoveredBlockTypes(reg);
  if (missing.length > 0) {
    throw new Error(
      `explainer.v1.schema.json has block types not covered by scripts/schema-refs.ts: ${missing.join(", ")}`,
    );
  }
  const byFile = new Map<string, SchemaSection[]>();
  for (const section of SECTIONS) {
    const list = byFile.get(section.file) ?? [];
    list.push(section);
    byFile.set(section.file, list);
  }
  const stale: string[] = [];
  for (const [relFile, sections] of byFile) {
    const abs = resolve(ROOT, relFile);
    const current = readFileSync(abs, "utf8");
    let next = current;
    for (const section of sections) {
      next = withSchemaSection(next, section, reg);
    }
    if (next !== current) {
      stale.push(relFile);
      if (!checkOnly) writeFileSync(abs, next);
    }
  }
  return stale;
}

if (import.meta.main) {
  const check = process.argv.includes("--check");
  const stale = syncSchemaRefs(check);
  if (check && stale.length > 0) {
    process.stdout.write(`Schema references are out of date (${stale.join(", ")}); run node scripts/schema-refs.ts\n`);
    process.exit(1);
  }
}
