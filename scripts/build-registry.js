#!/usr/bin/env node

/**
 * PAAVerse Registry Builder
 *
 * Scans the agents directory for paaverse.json manifests,
 * validates them, and compiles into a single registry.json
 * for the website to consume.
 *
 * Usage: node scripts/build-registry.js
 */

const fs = require('fs');
const path = require('path');

const AGENTS_DIR = path.resolve(__dirname, '../../agents');
const OUTPUT_FILE = path.resolve(__dirname, '../website-v2/registry.json');

const REQUIRED_FIELDS = ['version', 'id', 'name', 'title', 'domain', 'status', 'description', 'personality', 'greetings', 'tech', 'execution', 'channels', 'skills', 'pricing'];
const VALID_DOMAINS = ['finance', 'content', 'ecommerce', 'marketing', 'education', 'travel', 'infra'];
const VALID_STATUSES = ['live', 'beta', 'dev'];
const VALID_EXEC_TYPES = ['service', 'trigger', 'cli', 'spa', 'streamlit'];
const VALID_CHANNELS = ['api', 'webhook', 'slack', 'whatsapp', 'email', 'dashboard'];

const DOMAIN_NAMES = {
  finance: 'Finance',
  content: 'Content',
  ecommerce: 'E-commerce',
  marketing: 'Marketing',
  education: 'Education',
  travel: 'Travel',
  infra: 'Infrastructure',
};

// --- Discovery ---

function findManifests(dir) {
  const results = [];

  function walk(current) {
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name === 'paaverse.json') {
        results.push(full);
      }
    }
  }

  walk(dir);
  return results;
}

// --- Validation ---

function validate(manifest, filePath) {
  const errors = [];
  const rel = path.relative(AGENTS_DIR, filePath);

  for (const field of REQUIRED_FIELDS) {
    if (manifest[field] === undefined || manifest[field] === null) {
      errors.push(`${rel}: missing required field "${field}"`);
    }
  }

  if (manifest.domain && !VALID_DOMAINS.includes(manifest.domain)) {
    errors.push(`${rel}: invalid domain "${manifest.domain}" (expected: ${VALID_DOMAINS.join(', ')})`);
  }

  if (manifest.status && !VALID_STATUSES.includes(manifest.status)) {
    errors.push(`${rel}: invalid status "${manifest.status}" (expected: ${VALID_STATUSES.join(', ')})`);
  }

  if (manifest.execution?.type && !VALID_EXEC_TYPES.includes(manifest.execution.type)) {
    errors.push(`${rel}: invalid execution.type "${manifest.execution.type}" (expected: ${VALID_EXEC_TYPES.join(', ')})`);
  }

  if (manifest.channels && Array.isArray(manifest.channels)) {
    for (const ch of manifest.channels) {
      if (!VALID_CHANNELS.includes(ch)) {
        errors.push(`${rel}: invalid channel "${ch}" (expected: ${VALID_CHANNELS.join(', ')})`);
      }
    }
  }

  if (manifest.tech && !manifest.tech.stack) {
    errors.push(`${rel}: missing tech.stack`);
  }

  if (manifest.pricing && !manifest.pricing.display) {
    errors.push(`${rel}: missing pricing.display`);
  }

  if (!Array.isArray(manifest.greetings) || manifest.greetings.length < 2) {
    errors.push(`${rel}: greetings must be an array with at least 2 entries`);
  }

  if (!Array.isArray(manifest.skills) || manifest.skills.length < 1) {
    errors.push(`${rel}: skills must be a non-empty array`);
  }

  return errors;
}

// --- Transform: manifest → website agent format ---

function toAgent(manifest) {
  return {
    id: manifest.id,
    name: manifest.name,
    title: manifest.title,
    status: manifest.status,
    stack: manifest.tech?.stack || [],
    channels: manifest.channels || [],
    personality: manifest.personality,
    skills: manifest.skills || [],
    tasksDone: manifest.metrics?.tasks_done || 0,
    rating: String(manifest.metrics?.rating || '0'),
    price: manifest.pricing?.display || 'N/A',
    greetings: manifest.greetings || [],
    description: manifest.description,
    execution: manifest.execution,
    tech: manifest.tech,
    api: manifest.api || null,
    links: manifest.links || null,
    pricing: manifest.pricing,
  };
}

// --- Main ---

function main() {
  console.log('PAAVerse Registry Builder\n');

  // 1. Find manifests
  const files = findManifests(AGENTS_DIR);
  console.log(`Found ${files.length} paaverse.json file(s) in ${AGENTS_DIR}\n`);

  if (files.length === 0) {
    console.error('No paaverse.json files found. Nothing to build.');
    process.exit(1);
  }

  // 2. Parse and validate
  const manifests = [];
  const allErrors = [];

  for (const file of files) {
    let raw;
    try {
      raw = fs.readFileSync(file, 'utf-8');
    } catch (err) {
      allErrors.push(`Failed to read ${file}: ${err.message}`);
      continue;
    }

    let manifest;
    try {
      manifest = JSON.parse(raw);
    } catch (err) {
      allErrors.push(`Invalid JSON in ${file}: ${err.message}`);
      continue;
    }

    const errors = validate(manifest, file);
    if (errors.length > 0) {
      allErrors.push(...errors);
    }

    manifests.push({ manifest, file });
  }

  // 3. Report errors
  if (allErrors.length > 0) {
    console.log('Validation warnings:');
    allErrors.forEach(e => console.log(`  ⚠  ${e}`));
    console.log('');
  }

  // Check for duplicate IDs
  const ids = manifests.map(m => m.manifest.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length > 0) {
    console.error(`ERROR: Duplicate agent IDs found: ${[...new Set(dupes)].join(', ')}`);
    process.exit(1);
  }

  // 4. Group by domain
  const domainMap = {};
  for (const { manifest, file } of manifests) {
    const domain = manifest.domain || 'unknown';
    if (!domainMap[domain]) {
      domainMap[domain] = [];
    }
    domainMap[domain].push(toAgent(manifest));
    const rel = path.relative(AGENTS_DIR, file);
    console.log(`  ✓  ${manifest.id.padEnd(12)} ${manifest.name.padEnd(20)} [${domain}] ← ${rel}`);
  }

  // 5. Build registry
  const domains = VALID_DOMAINS
    .filter(d => domainMap[d])
    .map(d => ({
      id: d,
      name: DOMAIN_NAMES[d] || d,
      agents: domainMap[d],
    }));

  const registry = {
    version: '1',
    generated: new Date().toISOString(),
    agent_count: manifests.length,
    domains,
  };

  // 6. Write output
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(registry, null, 2));
  console.log(`\nRegistry written to ${OUTPUT_FILE}`);
  console.log(`  ${manifests.length} agents across ${domains.length} domains`);

  if (allErrors.length > 0) {
    console.log(`\n${allErrors.length} validation warning(s) — review above`);
  } else {
    console.log('\nAll manifests valid. Build complete.');
  }
}

main();
