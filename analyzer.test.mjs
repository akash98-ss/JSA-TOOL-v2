import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from './analyzer.mjs';
import { renderHtml } from './report.mjs';
test('synthetic hygiene patterns',()=>{
  const result=analyze("eval('SYNTHETIC_MARKER'); node.innerHTML = 'example'; postMessage('hello','*'); document.write('sample');",'fixture.js');
  assert.deepEqual(result.findings.map(f=>f.rule),['JSA001','JSA002','JSA003','JSA004']);
  assert.ok(result.findings.every(f=>f.line===1 && f.column>0));
  assert.ok(!JSON.stringify(result).includes('SYNTHETIC_MARKER'));
});
test('safe examples and comments produce no findings',()=>{
  const result=analyze("// eval('not code')\nconst msg='eval(hello)'; node.textContent=msg; postMessage('hello','https://example.invalid');",'safe.js');
  assert.equal(result.findings.length,0);
});
test('syntax error records status without source',()=>{
  const result=analyze("const = PRIVATE_SYNTHETIC_MARKER",'broken.js');
  assert.equal(result.status,'parse-error');
  assert.ok(!JSON.stringify(result).includes('PRIVATE_SYNTHETIC_MARKER'));
});
test('report escapes file label',()=>{
  const f=analyze("eval('placeholder')",'<script>bad</script>');
  const html=renderHtml({files:[f],summary:{findings:1}});
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
});
