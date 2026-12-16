#!/usr/bin/env node
/**
 * Structural check for the Apon Shopify theme.
 * Run from the theme root: node scripts/check-structure.mjs
 *
 * Verifies:
 *  - every JSON file parses (templates, config, locales)
 *  - every section type used by a template exists
 *  - template order lists match their section keys
 *  - every {% schema %} block is valid JSON
 *  - every {% render %} and {% section %} target exists
 *  - every asset_url reference exists in assets/
 *  - every translation key used exists in locales/en.default.json
 *  - Liquid block tags are balanced
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const warnings = [];

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

function list(dir, ext) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((name) => name.endsWith(ext))
    .map((name) => `${dir}/${name}`);
}

function fail(message) {
  errors.push(message);
}

/* ---------------------------------------------------------------- JSON */

const jsonFiles = [
  ...list('templates', '.json'),
  ...list('config', '.json'),
  ...list('locales', '.json')
];

const parsed = {};
for (const file of jsonFiles) {
  try {
    parsed[file] = JSON.parse(read(file));
  } catch (error) {
    fail(`${file}: invalid JSON — ${error.message}`);
  }
}

/* ------------------------------------------------------------ templates */

const sectionFiles = new Set(
  list('sections', '.liquid').map((file) => path.basename(file, '.liquid'))
);

// Collect each section's schema so template settings can be checked against it.
const sectionSchemas = {};
for (const file of list('sections', '.liquid')) {
  const name = path.basename(file, '.liquid');
  const source = read(file);
  const match = source.match(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/);
  if (!match) {
    fail(`${file}: no {% schema %} block`);
    continue;
  }
  try {
    sectionSchemas[name] = JSON.parse(match[1]);
  } catch (error) {
    fail(`${file}: invalid section schema JSON — ${error.message}`);
  }
}

for (const file of list('templates', '.json')) {
  const template = parsed[file];
  if (!template) continue;

  const sections = template.sections || {};
  for (const [id, section] of Object.entries(sections)) {
    if (!section.type) {
      fail(`${file}: section "${id}" has no type`);
      continue;
    }
    if (!sectionFiles.has(section.type)) {
      fail(`${file}: section "${id}" uses missing sections/${section.type}.liquid`);
      continue;
    }

    const schema = sectionSchemas[section.type];
    if (!schema) continue;

    const settingIds = new Set((schema.settings || []).map((setting) => setting.id).filter(Boolean));
    for (const key of Object.keys(section.settings || {})) {
      if (!settingIds.has(key)) {
        fail(`${file}: section "${id}" (${section.type}) sets unknown setting "${key}"`);
      }
    }

    const blockTypes = new Set((schema.blocks || []).map((block) => block.type));
    for (const [blockId, block] of Object.entries(section.blocks || {})) {
      if (!blockTypes.has(block.type)) {
        fail(`${file}: section "${id}" block "${blockId}" uses unknown block type "${block.type}"`);
        continue;
      }
      const blockSchema = (schema.blocks || []).find((candidate) => candidate.type === block.type);
      const blockSettingIds = new Set(
        ((blockSchema && blockSchema.settings) || []).map((setting) => setting.id).filter(Boolean)
      );
      for (const key of Object.keys(block.settings || {})) {
        if (!blockSettingIds.has(key)) {
          fail(`${file}: section "${id}" block "${blockId}" sets unknown setting "${key}"`);
        }
      }
    }
    for (const blockId of section.block_order || []) {
      if (!(section.blocks || {})[blockId]) {
        fail(`${file}: section "${id}" block_order lists unknown block "${blockId}"`);
      }
    }
  }

  const order = template.order || [];
  for (const id of order) {
    if (!sections[id]) fail(`${file}: order lists unknown section "${id}"`);
  }
  for (const id of Object.keys(sections)) {
    if (!order.includes(id)) warnings.push(`${file}: section "${id}" is not in order`);
  }
}

/* ------------------------------------------------------- liquid sections */

const liquidFiles = [
  ...list('layout', '.liquid'),
  ...list('sections', '.liquid'),
  ...list('snippets', '.liquid'),
  ...list('templates', '.liquid')
];

const snippetFiles = new Set(
  list('snippets', '.liquid').map((file) => path.basename(file, '.liquid'))
);

const assetFiles = new Set(
  fs.existsSync(path.join(root, 'assets')) ? fs.readdirSync(path.join(root, 'assets')) : []
);

const locale = parsed['locales/en.default.json'] || {};

function hasKey(object, dotted) {
  return dotted.split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), object) !== undefined;
}

const blockTags = [
  ['if', 'endif'],
  ['unless', 'endunless'],
  ['for', 'endfor'],
  ['case', 'endcase'],
  ['form', 'endform'],
  ['paginate', 'endpaginate'],
  ['schema', 'endschema'],
  ['comment', 'endcomment'],
  ['style', 'endstyle'],
  ['capture', 'endcapture'],
  ['tablerow', 'endtablerow']
];

for (const file of liquidFiles) {
  const source = read(file);

  // schema blocks
  const schemaMatches = source.matchAll(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/g);
  for (const match of schemaMatches) {
    try {
      JSON.parse(match[1]);
    } catch (error) {
      fail(`${file}: invalid section schema JSON — ${error.message}`);
    }
  }

  // render / section targets
  for (const match of source.matchAll(/{%-?\s*render\s+'([^']+)'/g)) {
    if (!snippetFiles.has(match[1])) fail(`${file}: renders missing snippet "${match[1]}"`);
  }
  for (const match of source.matchAll(/{%-?\s*section\s+'([^']+)'/g)) {
    if (!sectionFiles.has(match[1])) fail(`${file}: includes missing section "${match[1]}"`);
  }

  // asset references
  for (const match of source.matchAll(/'([^']+)'\s*\|\s*asset_url/g)) {
    if (!assetFiles.has(match[1])) fail(`${file}: references missing asset "${match[1]}"`);
  }

  // translation keys
  for (const match of source.matchAll(/'([a-z0-9_]+(?:\.[a-z0-9_]+)+)'\s*\|\s*t\b/g)) {
    if (!hasKey(locale, match[1])) fail(`${file}: missing translation key "${match[1]}"`);
  }

  // balanced block tags
  for (const [open, close] of blockTags) {
    const opens = (source.match(new RegExp(`{%-?\\s*${open}\\b`, 'g')) || []).length;
    const closes = (source.match(new RegExp(`{%-?\\s*${close}\\b`, 'g')) || []).length;
    if (opens !== closes) {
      fail(`${file}: unbalanced ${open}/${close} (${opens} open, ${closes} close)`);
    }
  }
}

/* --------------------------------------------------------------- report */

for (const warning of warnings) console.log(`warning: ${warning}`);

if (errors.length) {
  for (const error of errors) console.error(`error: ${error}`);
  console.error(`\n${errors.length} structural error(s).`);
  process.exit(1);
}

console.log(
  `OK — ${jsonFiles.length} JSON files, ${liquidFiles.length} Liquid files, ` +
    `${sectionFiles.size} sections, ${snippetFiles.size} snippets, ${assetFiles.size} assets.`
);
