#!/usr/bin/env node
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { writeFile, readFile } from 'node:fs/promises'
import { render } from './report.mjs'

async function trace(browser, input) {
  const context = await browser.newContext()
  try {
    const page = await context.newPage()
    const url = /^https?:\/\//i.test(input) ? input : pathToFileURL(input).href
    const response = await page.goto(url)
    if (response && !response.ok()) throw Error('HTTP ' + response.status())
    const steps = [], counts = new Map()
    // Keep DOM references inside the page, separate from report identifiers.
    const seen = await page.evaluateHandle(() => new WeakSet())
    for (let i = 0; i < 100; i++) {
      await page.keyboard.press('Tab')
      const step = await page.evaluate(visited => {
        const el = document.activeElement
        if (!el || el === document.body || el === document.documentElement) return null
        if (visited.has(el)) return 'repeat'
        visited.add(el)
        const tag = el.localName
        const text = el.getAttribute('aria-label') || el.labels?.[0]?.innerText ||
          (['a','button','summary'].includes(tag) ? el.innerText : '') || tag
        return {tag, label: text.trim().replace(/\s+/g,' ').slice(0,80), id: el.id}
      }, seen)
      if (!step) return {steps, note: steps.length ? '' : 'No Tab stops observed'}
      if (step === 'repeat') return {steps, note:'Stopped at repeated focus'}
      const key = JSON.stringify([step.tag, step.id || null, step.id ? null : step.label])
      const occurrence = (counts.get(key) || 0) + 1
      counts.set(key, occurrence)
      steps.push({tag:step.tag, label:step.label, key:key + occurrence})
    }
    return {steps, note:'Stopped at 100 steps'}
  } finally {
    await context.close()
  }
}

async function main([before, after, output = 'focus-route-diff.html', ...extra]) {
  const usage = 'FocusRouteDiff · Usage: focus-route-diff BEFORE AFTER [report.html]\nCompare local paths or HTTP(S) URLs. Default output: focus-route-diff.html'
  if (!after && ['--help','-h'].includes(before)) return console.log(usage)
  if (!after || extra.length || !/\.html?$/i.test(output)) {
    throw Error(usage)
  }
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try {
    const a = await trace(browser, before)
    const b = await trace(browser, after)
    const html = render(a,b)
    // Allow regeneration of our reports, protect unrelated files.
    const previous = await readFile(output,'utf8').catch(error => {
      if (error.code !== 'ENOENT') throw error
    })
    if (previous !== undefined && !previous.startsWith('<!doctype html><!-- FocusRouteDiff -->'))
      throw Error('Choose a new report filename')
    await writeFile(output, html, {flag: previous === undefined ? 'wx' : 'w'})
    console.log(a.steps.length, '→', b.steps.length, 'Tab stops |', output)
  } finally {
    await browser.close()
  }
}
main(process.argv.slice(2)).catch(error => {
  console.error('FocusRouteDiff:', error.message.split('\n')[0])
  process.exitCode = 1
})
