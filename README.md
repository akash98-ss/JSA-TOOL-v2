# JSA 2.0 — local security hygiene review

Standalone defensive draft: inspect explicitly selected JavaScript files you own. No crawling, network requests, secret extraction, payloads or code execution. The scanner parses JavaScript using Acorn; it does not execute the input.

## Start

- Requires Node.js 20+ and npm.
- Install the pinned parser: npm ci --ignore-scripts
- Run regression checks: npm test
- Review an explicitly selected file: npm run scan -- --owned path/to/local.js
- Open the generated HTML report under reports/. A machine-readable JSON report is also included.

## Design

Explicit file selection -> path/size checks -> Acorn parser -> hygiene rules -> review findings -> local JSON/HTML report.

Rules cover dynamic code evaluation, HTML-writing APIs, broad postMessage destination and legacy document writing. Each finding includes rule, severity and confidence, line/column, generic remediation and a redacted evidence placeholder. No raw source is included in output.

## Limits

This is a review aid, not proof of a vulnerability. Rules identify syntax patterns, not data flow or verified runtime behavior. Shadowed identifiers/custom methods may cause false positives. Computed properties and many other unsafe patterns are not covered. Findings should be manually verified in your own code. Does not analyze TypeScript/JSX, nor parse arbitrary directories. Parse errors are reported without source text. Limit of 50 files and 2 MiB per file.

This standalone version is separate from JSA V1. The original repository remains unchanged.

