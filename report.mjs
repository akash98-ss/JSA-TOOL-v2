export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}
export function renderHtml(report) {
  const esc = escapeHtml;
  const rows = report.files.flatMap(f => f.findings.map(x =>
    '<tr>' + [x.file,x.line,x.column,x.rule,x.severity,x.confidence,x.message,x.remediation,x.evidence].map(v => '<td>'+esc(v)+'</td>').join('') + '</tr>')).join('');
  const statuses = report.files.map(f => '<li>'+esc(f.file)+': '+esc(f.status)+(f.line ? ' (line '+esc(f.line)+')':'')+'</li>').join('');
  const headings = ['File','Line','Column','Rule','Severity','Confidence','Review note','Remediation','Evidence'].map(x=>'<th scope="col">'+x+'</th>').join('');
  return '<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>JSA local review</title></head><body><h1>JSA 2.0 local review</h1><p>Static hygiene suggestions only. Findings require human review; unreported issues may exist. Source code is never included.</p><h2>Input status</h2><ul>'+statuses+'</ul><h2>Findings ('+report.summary.findings+')</h2><table border="1"><thead><tr>'+headings+'</tr></thead><tbody>'+rows+'</tbody></table></body></html>';
}
