# 🛡️ JSA 2.0 | JavaScript Security Hygiene Review

**A lightweight, syntax-aware local code-review assistant for JavaScript.**

`Node.js 20+` · `Acorn AST` · `JSON & HTML reports` · `v2.0.0`

JSA 2.0 helps developers identify code that deserves a closer security review and understand safer alternatives. It is a standalone portfolio project that builds on the ideas of the original JSA V1 while focusing on defensive, offline source review.

## ✨ Highlights

- Parse JavaScript into an abstract syntax tree (AST), rather than relying solely on string matching.
- Review common security-hygiene patterns with a severity and confidence rating.
- Identify the file, line and column without exposing raw source or secret values.
- Explain the recommended remediation alongside each review note.
- Generate a structured JSON report and standalone, escaped HTML report.
- Keep analysis local: no remote URLs, crawling, code execution, external service calls or secret extraction.

## 🧩 Architecture

```mermaid
flowchart LR
 A[Explicit local JS file selection] --> B[File and size validation]
 B --> C[Acorn parser]
 C --> D[Static hygiene rules]
 D --> E[Review findings]
 E --> F[JSON report]
 E --> G[HTML report]
```

The parser understands JavaScript syntax, and a small rule engine visits AST nodes to identify review-worthy patterns. Findings are advisory, not verified vulnerabilities. Input source is never executed.

## 📂 Project structure

```text
JSA-TOOL-v2/
├── analyzer.mjs       # Parser and review-rule engine
├── cli.mjs            # Explicit local-file input and reporting
├── report.mjs         # Safe HTML report rendering
├── analyzer.test.mjs  # Synthetic regression tests
├── example.js         # Harmless demonstration fixture
├── package.json
├── package-lock.json
└── README.md
```

Generated reports and installed dependencies are excluded from Git.

## 🔍 Review categories

| ID | Review category | Severity | Suggested improvement |
|---|---|---|---|
| JSA001 | Dynamic code evaluation | Medium | Use defined functions and structured data |
| JSA002 | HTML-writing APIs | Medium | Prefer safe text rendering or vetted sanitization |
| JSA003 | Broad message destination | Low | Specify an explicit trusted destination |
| JSA004 | Legacy document writing | Low | Prefer explicit DOM construction |

All four checks use medium confidence, since syntax alone cannot establish real-world impact.

## 🚀 Getting started

Use Node.js 20+ and npm. Install the pinned parser, run the regression suite, then try the included synthetic fixture:

```bash
npm ci --ignore-scripts
npm test
npm run scan -- --owned example.js
```

Review the generated HTML and JSON files in the local reports directory.

## ✅ Verification

Four regression tests passed on the local development machine: synthetic patterns, benign examples, parse-error handling, and HTML escaping. The CLI was exercised with the included sample and generated both report formats. Directory input was rejected as designed.

## 🧭 Scope and limitations

JSA is for files you own or are explicitly authorized to review. It is not a vulnerability scanner, exploit framework or substitute for manual code review. It does not inspect remote sites, enumerate endpoints, verify exploitation, execute source, or harvest credentials.

The rules are intentionally small and syntax-based; false positives and missed patterns are possible. No taint or data-flow analysis, TypeScript or JSX support is claimed. Inputs are explicitly selected local JavaScript files, limited to 50 files and 2 MiB per file. Review any finding in its application context before taking action.

## 📈 Roadmap

- Expand synthetic regression coverage.
- Improve report accessibility and rule explanations.
- Document remediation examples and review methodology.
- Measure false-positive rates on consented, non-sensitive test fixtures.

JSA V1 remains a separate project. This repository documents the standalone defensive 2.0 implementation.

