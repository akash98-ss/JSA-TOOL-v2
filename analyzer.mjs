import { parse } from 'acorn';

const RULES = {
  "JSA001": { severity: "medium", confidence: "medium", message: "Dynamic code evaluation needs review", remediation: "Use explicitly defined functions or structured data instead of evaluating strings." },
  "JSA002": { severity: "medium", confidence: "medium", message: "HTML-writing API needs review", remediation: "Use textContent for plain text or a vetted sanitization process when rendering HTML." },
  "JSA003": { severity: "low", confidence: "medium", message: "Unrestricted message destination needs review", remediation: "Use an explicit trusted destination origin when sending cross-window messages." },
  "JSA004": { severity: "low", confidence: "medium", message: "Legacy document writing API needs review", remediation: "Prefer explicit DOM construction and textContent." },
};
const name = n => n?.type === 'Identifier' ? n.name : undefined;
const property = n => n?.type === 'MemberExpression' && !n.computed ? name(n.property) : undefined;
const directGlobal = (n, id) => name(n) === id;
export function analyze(source, file) {
  let ast;
  try { ast = parse(source, {ecmaVersion:'latest', sourceType:'module', locations:true}); }
  catch (first) {
    try { ast = parse(source, {ecmaVersion:'latest', sourceType:'script', locations:true, allowHashBang:true}); }
    catch (e) { return { file, status:'parse-error', line:e.loc?.line ?? null, findings:[] }; }
  }
  const findings = [];
  function add(rule, node) {
    findings.push({rule, ...RULES[rule], file, line:node.loc.start.line, column:node.loc.start.column + 1, evidence:"[source omitted]", status:"review"});
  }
  const stack = [ast];
  while (stack.length) {
    const node = stack.pop();
    if (!node || typeof node !== 'object') continue;
    if (node.type === 'CallExpression' || node.type === 'NewExpression') {
      const fn = node.callee;
      if (directGlobal(fn, 'eval') || directGlobal(fn, 'Function')) add('JSA001', node);
      if (node.type === 'CallExpression' && directGlobal(fn?.object,'document') && ['write','writeln'].includes(property(fn))) add('JSA004',node);
      if (node.type === 'CallExpression' && (directGlobal(fn,'postMessage') || property(fn) === 'postMessage') && node.arguments[1]?.type === 'Literal' && node.arguments[1].value === '*') add('JSA003',node);
    }
    if (node.type === 'AssignmentExpression' && ['innerHTML','outerHTML'].includes(property(node.left))) add('JSA002',node);
    for (const [key,value] of Object.entries(node)) {
      if (['loc','start','end'].includes(key)) continue;
      if (Array.isArray(value)) {
        for (let i=value.length-1;i>=0;i--) if (value[i] && typeof value[i].type === 'string') stack.push(value[i]);
      } else if (value && typeof value.type === 'string') stack.push(value);
    }
  }
  findings.sort((a,b)=>a.line-b.line || a.column-b.column || a.rule.localeCompare(b.rule));
  return {file,status:'parsed',findings};
}
