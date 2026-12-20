const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

// Compare ranks among shared controls so insertions don't move every later step.
function annotate(route, other, missing) {
  const keys = new Set(route.map(x => x.key))
  const ranks = new Map(other.filter(x => keys.has(x.key)).map((x,i) => [x.key,i]))
  let rank = 0
  return route.map(x => ({
    ...x, state: !ranks.has(x.key) ? missing : ranks.get(x.key) !== rank++ ? 'Moved' : ''
  }))
}

export function render(a,b) {
  const left = annotate(a.steps,b.steps,'Removed')
  const right = annotate(b.steps,a.steps,'Added')
  const changes = [...left.filter(x => x.state === 'Removed'), ...right.filter(x => x.state)]
  function panel(title, rows, note) {
    return `<section><h2>${title}<small>${rows.length} steps</small></h2>
    <ol>${rows.map((x,i) => `<li class="${x.state}"><b>${i+1}</b>
    <div dir="auto">${escape(x.label)}<small>${escape(x.tag)}</small></div>
    <strong>${x.state}</strong></li>`).join('')}</ol>
    ${note ? `<p>${escape(note)}</p>` : ''}</section>`
  }
  return `<!doctype html><!-- FocusRouteDiff -->
<html lang="en"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>FocusRouteDiff · Focus order</title>
<style>
*{box-sizing:border-box}body{background:#f4f6f9;color:#172b40;font:16px system-ui;margin:0}
main{max-width:980px;margin:auto;padding:5vh 4%}header{font-weight:800;color:#4643ae}
kbd{background:#4742bc;color:white;border-radius:7px;padding:5px 10px;margin-right:8px}
h1{font-size:clamp(30px,5vw,46px);letter-spacing:-.04em;margin:25px 0 10px}
aside{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:24px}
article{display:grid;grid-template-columns:1fr 1fr;gap:20px}
section{min-width:0;border:1px solid #dce2ea;border-radius:18px;background:white;overflow:hidden}
h2,li{display:flex;align-items:center;gap:14px;padding:16px 20px;margin:0}
h2{font-size:20px}small,footer{display:block;font:14px system-ui;color:#536579}
h2 small,strong{margin-left:auto}ol{list-style:none;margin:0;padding:0}
li{border-top:1px solid #e7ebef;font-weight:600}div,span{overflow-wrap:anywhere}
b{background:white;border:1px solid #ccd6e2;border-radius:50%;flex:none;width:31px;text-align:center;font:15px/29px monospace}
strong,span{font-size:14px}span{padding:7px 12px;border-radius:8px}
.Removed{background:#ffe7e3;color:#942d21}.Moved{background:#fff2ce;color:#704700}
.Added{background:#d9f8ee;color:#075944}footer,p{margin:20px 0}p{padding:0 20px}
@media(max-width:720px){article{grid-template-columns:1fr}li{padding:14px 10px;gap:8px}}
</style><main><header><kbd>Tab ↹</kbd>FocusRouteDiff</header><h1>Focus order</h1>
<aside>${changes.map(x => `<span class="${x.state}"><strong>${x.state}</strong> · ${escape(x.label)}</span>`).join('') || 'No changes observed'}</aside>
<article>${panel('Before',left,a.note)}${panel('After',right,b.note)}</article>
<footer>Chromium · Forward Tab only · Numbers show focus order. Moved means a change in rank among shared steps.</footer></main></html>`
}
