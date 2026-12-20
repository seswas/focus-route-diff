import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { render } from './report.mjs'

test('CLI checkout and self comparison', t => {
  const dir = mkdtempSync('./test-')
  t.after(() => rmSync(dir,{recursive:true}))
  function run(target) {
    const file = dir + '/result.html'
    execFileSync(process.execPath,['cli.mjs','demo/before.html',target,file])
    return readFileSync(file,'utf8')
  }
  const report = run('demo/after.html')
  assert.match(report,/Removed<\/strong> · Оформить/)
  assert.equal(report.match(/class="Removed"/g).length,2)
  assert.doesNotMatch(report,/class="(Moved|Added)"/)
  const same = run('demo/before.html')
  assert.match(same,/No changes observed/)
  assert.equal(same.match(/<li /g).length,8)
  assert.doesNotMatch(same,/class="(Moved|Removed|Added)"/)
})

test('added, reordered and escaped labels', () => {
  const route = (...labels) => ({steps:labels.map(label=>({key:label,label,tag:'button'}))})
  const html = render(route('a','b'), route('b','<script>','a'))
  assert.match(html,/Added<\/strong> · &lt;script&gt;/)
  assert.doesNotMatch(html,/<script>/)
  assert.equal(html.match(/Moved<\/strong> ·/g).length,2)
})
