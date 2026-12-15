#!/usr/bin/env node
/* global console, process */
// Dependency audit gate for CI.
//
// Fails on high/critical advisories that are not explicitly accepted below.
// Accepted entries must be build/CLI-only and documented in SECURITY.md. Remove an
// entry as soon as upstream ships a release with the fixed dependency.

import {execSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

const BLOCKING = new Set(['high', 'critical'])

// Empty since sanity@7.0.0 dropped the tar/skills chain. Keep the mechanism in
// place so a new build-time advisory has to be accepted explicitly.
const ACCEPTED = new Map()

function readAudit() {
  try {
    return JSON.parse(
      execSync('npm audit --json', {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}),
    )
  } catch (error) {
    // npm exits 1 when it finds vulnerabilities; the JSON report is still on stdout.
    if (error.stdout) return JSON.parse(error.stdout)
    throw error
  }
}

const report = readAudit()
const counts = report.metadata?.vulnerabilities ?? {}
const findings = []

for (const [name, entry] of Object.entries(report.vulnerabilities ?? {})) {
  for (const via of entry.via ?? []) {
    if (typeof via === 'string' || !BLOCKING.has(via.severity)) continue

    for (const node of entry.nodes ?? []) {
      const {version} = JSON.parse(readFileSync(join(node, 'package.json'), 'utf8'))
      findings.push({name, version, advisory: via})
    }
  }
}

const accepted = new Map()
const unaccepted = []

for (const finding of findings) {
  const key = `${finding.name}@${finding.version}`
  // Critical advisories always fail, even when the package is allowlisted.
  if (finding.advisory.severity !== 'critical' && ACCEPTED.has(key)) {
    accepted.set(key, finding)
  } else {
    unaccepted.push(finding)
  }
}

console.log(
  `npm audit: ${counts.total ?? 0} vulnerable packages ` +
    `(low=${counts.low ?? 0} moderate=${counts.moderate ?? 0} ` +
    `high=${counts.high ?? 0} critical=${counts.critical ?? 0})`,
)

for (const [key, {name, version}] of accepted) {
  console.log(`accepted risk: ${name}@${version} — ${ACCEPTED.get(key)}`)
}

if (unaccepted.length > 0) {
  for (const {name, version, advisory} of unaccepted) {
    console.error(
      `::error::${name}@${version} ${advisory.severity}: ${advisory.title} (${advisory.url})`,
    )
  }
  process.exit(1)
}

console.log('No unaccepted high/critical advisories.')
