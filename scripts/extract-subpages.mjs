import {createRequire} from 'node:module'
import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs'

const req = createRequire(import.meta.url)
let chromium
try {
  ({chromium} = req('playwright'))
} catch {
  ({chromium} = req(path.join(os.tmpdir(), 'forma-pw/node_modules/playwright')))
}

const ORIGIN = 'https://formastudio.framer.ai'
const OUT_ROOT = path.resolve('_reference/pages')

function slugForUrl(urlStr) {
  const {pathname} = new URL(urlStr)
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/') return null
  if (clean === '/about') return 'about'
  if (clean === '/projects/project') return 'projects'
  if (clean === '/contact') return 'contact'
  if (clean === '/legals/privay-policy' || clean === '/legals/privacy-policy') return 'privacy-policy'
  if (clean === '/legals/terms-conditions') return 'terms-conditions'
  if (clean.startsWith('/projects/')) {
    return 'projects-' + clean.slice('/projects/'.length).replace(/[^a-z0-9-]+/gi, '-').toLowerCase()
  }
  return clean.slice(1).replace(/[^a-z0-9-]+/gi, '-').toLowerCase()
}

function sanitizeName(name) {
  return (name || 'section')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section'
}

async function discoverSubpages(browser) {
  const context = await browser.newContext({viewport: {width: 1440, height: 900}})
  const page = await context.newPage()
  const discovered = new Map()
  const visited = new Set()
  const queue = [ORIGIN + '/']

  try {
    const res = await page.goto(ORIGIN + '/sitemap.xml', {waitUntil: 'domcontentloaded', timeout: 20000})
    if (res && res.status() === 200) {
      const xml = await page.content()
      for (const m of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
        const u = m[1].split('#')[0].split('?')[0]
        if (u.startsWith(ORIGIN) && !queue.includes(u)) queue.push(u)
      }
    }
  } catch (err) {
    console.warn('Sitemap check failed:', err.message)
  }

  while (queue.length) {
    const url = queue.shift().split('#')[0].split('?')[0]
    if (visited.has(url)) continue
    visited.add(url)
    try {
      const resp = await page.goto(url, {waitUntil: 'networkidle', timeout: 60000})
      const status = resp?.status() ?? 0
      const finalUrl = page.url().split('#')[0].split('?')[0]
      const links = await page.evaluate(() =>
        [...document.querySelectorAll('a[href]')].map(a => ({
          href: a.href,
          text: (a.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 80)
        }))
      )
      const slug = slugForUrl(finalUrl)
      if (slug && status >= 200 && status < 400 && !discovered.has(slug)) {
        discovered.set(slug, {slug, url: finalUrl, status})
      }
      for (const l of links) {
        const clean = l.href.split('#')[0].split('?')[0]
        if (clean.startsWith(ORIGIN) && !visited.has(clean) && !queue.includes(clean)) {
          queue.push(clean)
        }
      }
    } catch (err) {
      console.warn('Crawl error on', url, err.message)
    }
  }

  await context.close()
  return [...discovered.values()]
}

async function extractViewport(browser, entry, mode, width, height) {
  const page = await browser.newPage({
    viewport: {width, height},
    isMobile: width === 390,
    hasTouch: width === 390
  })

  const fonts = new Set()
  const failures = []
  page.on('response', r => {
    if (r.request().resourceType() === 'font' || r.url().includes('fonts.googleapis')) {
      fonts.add(r.url())
    }
    if (r.status() >= 400) failures.push([r.status(), r.url()])
  })

  await page.goto(entry.url, {waitUntil: 'networkidle', timeout: 100000})

  await page.evaluate(async () => {
    await document.fonts.ready

    const allMains = [...document.querySelectorAll('[data-framer-name=main]')]
    const main = allMains.sort((a, b) => b.offsetHeight - a.offsetHeight)[0]
    const root = main.parentElement.parentElement
    const flow = e => e.offsetHeight > 80 && getComputedStyle(e).position !== 'fixed'
    const topRaw = [...main.children]
      .flatMap(e => (getComputedStyle(e).display === 'contents' ? [...e.children] : [e]))
      .filter(flow)

    // Detect whether a single top-level wrapper inside main is just inner padded content (e.g. /contact)
    let top = topRaw
    if (topRaw.length === 1 && main.localName === 'section' && topRaw[0].getBoundingClientRect().y > 20) {
      top = [main]
    } else if (
      topRaw.length === 1 &&
      topRaw[0].id === 'projects' &&
      topRaw[0].children.length === 2 &&
      topRaw[0].children[1].innerText.includes('Related Work')
    ) {
      // Project detail page: split into project-detail and related-work
      top = [topRaw[0], topRaw[0].children[1]]
    }

    const tail = [...root.children].filter(flow).filter(e => !e.contains(main))
    const nav = [...root.children].find(e => getComputedStyle(e).position === 'fixed' && e.offsetHeight)

    const classifyTail = el => {
      if (el.querySelector('footer')) return 'footer'
      const txt = el.innerText || ''
      if (txt.includes('Frequently Asked') || txt.includes('Your Questions, Answered') || el.querySelector('[data-framer-name="Expanded"],[data-framer-name="Collapsed"]')) {
        return 'faq'
      }
      if (txt.includes('Start a Project') || txt.includes('Ready to Elevate')) return 'cta'
      const inner = el.querySelector('section, footer, [data-framer-name]')
      return inner?.dataset.framerName || inner?.localName || 'section'
    }

    window.parts = [nav, ...top, ...tail].filter(Boolean)
    window.partSlices = window.parts.map((e, i) => {
      if (i === 1 && top.length === 2 && top[0].contains(top[1])) {
        // Project detail: stop before Related Work starts
        return {el: e, customHeightToNext: top[1]}
      }
      return {el: e, customHeightToNext: null}
    })

    window.names = window.parts.map((e, i) => {
      if (nav && e === nav) return 'navigation'
      if (tail.includes(e)) return classifyTail(e)
      if (top.length === 2 && top[0].contains(top[1])) {
        if (e === top[0]) return 'project-detail'
        if (e === top[1]) return 'related-work'
      }
      if (e.dataset.framerName && e.dataset.framerName !== 'main') return e.dataset.framerName
      return e.id || `section-${i}`
    })

    window.all = () => [...document.querySelectorAll('*')]
    window.label = e => [e.localName, e.id, e.dataset.framerName, e.getAttribute('class')?.split(' ')[0]].join('|')
    window.historyFrames = {}
    window.sample = () => {
      for (const [id, e] of [...document.querySelectorAll('#main *')].entries()) {
        const s = getComputedStyle(e)
        if (!e.style.transform && !e.style.opacity && s.transform === 'none' && s.position !== 'sticky' && !e.hasAttribute('data-framer-appear-id')) {
          continue
        }
        const key = id + ' ' + label(e)
        const row = [s.transform, s.opacity, s.filter, s.translate, s.scale, s.clipPath]
        const frames = (historyFrames[key] ??= [])
        if (!frames.length || JSON.stringify(frames.at(-1).slice(2)) !== JSON.stringify(row)) {
          frames.push([scrollY, Math.round(performance.now()), ...row])
        }
      }
    }
    sample()
  })

  const pause = ms => page.waitForTimeout(ms)
  const scroll = async y => {
    await page.evaluate(y => scrollTo({top: y, behavior: 'smooth'}), y)
    await pause(400)
    await page.evaluate(() => sample())
  }

  for (let y = 0; ; y += Math.floor(height * 0.55)) {
    await scroll(y)
    if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1)) break
  }
  await pause(1200)
  await page.evaluate(async () => {
    sample()
    await Promise.allSettled([...document.images].filter(e => e.offsetWidth).map(e => e.decode()))
    await document.fonts.ready
  })
  await scroll(0)
  await page.waitForFunction(() => scrollY === 0, null, {timeout: 15000}).catch(async () => {
    await page.evaluate(() => scrollTo({top: 0, behavior: 'instant'}))
  })
  await pause(1400)

  const map = await page.evaluate(() => {
    sample()
    return partSlices.map(({el, customHeightToNext}, i) => {
      const r = el.getBoundingClientRect()
      let h = r.height
      if (customHeightToNext) {
        h = Math.max(100, customHeightToNext.getBoundingClientRect().y - r.y)
      }
      return {
        index: i,
        name: names[i],
        slug: names[i]
          .trim()
          .toLowerCase()
          .replace(/&/g, 'and')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `section-${i}`,
        y: r.y,
        height: h,
        framerName: el.dataset.framerName || null,
        id: el.id || null,
        tag: el.localName
      }
    })
  })

  const pageDir = path.join(OUT_ROOT, entry.slug)
  fs.mkdirSync(pageDir, {recursive: true})

  await page.screenshot({
    path: path.join(pageDir, `${mode}-full.png`),
    fullPage: true,
    timeout: 60000
  })

  const docHeight = await page.evaluate(() => document.documentElement.scrollHeight)
  for (const sec of map) {
    const start = Math.max(0, Math.round(sec.y))
    const end = Math.min(docHeight, Math.round(sec.y + sec.height))
    const clipHeight = Math.max(1, end - start)
    const fileName = `section-${String(sec.index).padStart(2, '0')}-${sec.slug}-${mode}.png`
    await page.screenshot({
      path: path.join(pageDir, fileName),
      clip: {x: 0, y: start, width, height: clipHeight},
      fullPage: true
    })
  }

  const data = await page.evaluate(map => {
    const nodes = all()
    const ids = new Map(nodes.map((e, i) => [e, i]))
    const id = e => ids.get(e)
    const list = (e, s) => [e, ...e.querySelectorAll(s)].filter(t => t.matches(s))
    const rect = e => {
      const {x, y, width, height} = e.getBoundingClientRect()
      return {x, y, width, height}
    }
    const isVisible = e => {
      const s = getComputedStyle(e)
      return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0 && e.offsetWidth > 0 && e.offsetHeight > 0
    }

    const structure = parts.map((e, i) => {
      const isProjectSlice = map[i].name === 'project-detail'
      const stopNode = isProjectSlice ? parts[i + 1] : null
      const withinSlice = t => !stopNode || (!stopNode.contains(t) && t !== stopNode)
      return {
        ...map[i],
        node: id(e),
        text: e.innerText,
        blocks: list(e, '[data-framer-name],h1,h2,h3,h4,h5,h6,p,a,button,input,select,textarea,video,form')
          .filter(t => t.getClientRects().length && withinSlice(t))
          .map(t => ({
            node: id(t),
            parent: id(t.parentElement),
            tag: t.localName,
            name: t.dataset.framerName || undefined,
            href: t.href?.baseVal ?? t.href ?? undefined,
            rawHref: t.getAttribute('href') ?? undefined,
            type: t.type ?? undefined,
            inputName: t.name ?? undefined,
            placeholder: t.placeholder ?? undefined,
            src: t.currentSrc || undefined,
            text: t.matches('p,h1,h2,h3,h4,h5,h6,a,button,label') ? t.innerText : undefined,
            ...rect(t)
          })),
        images: list(e, 'img')
          .filter(withinSlice)
          .map(t => ({
            node: id(t),
            alt: t.alt,
            url: t.currentSrc || t.src,
            src: t.src,
            srcset: t.srcset,
            naturalWidth: t.naturalWidth,
            naturalHeight: t.naturalHeight,
            aspectRatio: t.naturalHeight ? t.naturalWidth / t.naturalHeight : null,
            ...rect(t)
          })),
        svgs: list(e, 'svg')
          .filter(withinSlice)
          .map(t => ({node: id(t), ...rect(t), raw: t.outerHTML})),
        internalLinks: list(e, 'a[href]')
          .filter(withinSlice)
          .filter(a => a.href.startsWith(location.origin))
          .map(a => ({
            href: a.href,
            rawHref: a.getAttribute('href'),
            text: (a.innerText || '').trim().replace(/\s+/g, ' '),
            ...rect(a)
          }))
      }
    })

    const interactive = {
      forms: [...document.querySelectorAll('form')].map(f => ({
        node: id(f),
        action: f.getAttribute('action'),
        method: f.getAttribute('method'),
        fields: [...f.querySelectorAll('input,select,textarea,button')]
          .filter(isVisible)
          .map(el => ({
            tag: el.localName,
            type: el.type || null,
            name: el.name || null,
            placeholder: el.placeholder || null,
            required: !!el.required,
            text: (el.innerText || '').trim() || undefined,
            options: el.localName === 'select' ? [...el.options].map(o => ({value: o.value, text: o.text})) : undefined,
            ...rect(el)
          }))
      })),
      faqItems: [...document.querySelectorAll('[data-framer-name="Expanded"],[data-framer-name="Collapsed"]')].map(el => ({
        node: id(el),
        initialState: el.dataset.framerName,
        text: el.innerText.trim(),
        ...rect(el)
      })),
      tabsOrFilters: [...document.querySelectorAll('[role=tab],[role=tablist],[data-framer-name*="filter" i],[data-framer-name*="tab" i]')].map(el => ({
        node: id(el),
        role: el.getAttribute('role'),
        name: el.dataset.framerName || null,
        text: el.innerText.trim(),
        ...rect(el)
      })),
      buttonsAndLinks: [...document.querySelectorAll('a[href], button, [role=button]')]
        .filter(isVisible)
        .map(el => ({
          node: id(el),
          tag: el.localName,
          name: el.dataset.framerName || null,
          href: el.href || null,
          rawHref: el.getAttribute('href') || null,
          text: (el.innerText || '').trim().replace(/\s+/g, ' '),
          ...rect(el)
        }))
    }

    const styles = []
    const motions = []
    const elements = []
    const palette = {}
    const markers = []
    const pseudo = []
    const keyframes = []
    const faces = []
    const rules = []
    const errors = []
    const read = (s, keys) => Object.fromEntries(keys.split(' ').map(k => [k, s[k]]))
    const intern = (a, v) => {
      const key = JSON.stringify(v)
      let i = a.indexOf(key)
      if (i < 0) i = a.push(key) - 1
      return i
    }
    const motionKeys =
      'transition transitionProperty transitionDuration transitionTimingFunction transitionDelay animation animationName animationDuration animationTimingFunction animationIterationCount animationTimeline transform transformOrigin translate scale rotate perspective willChange opacity filter clipPath'
    const styleKeys =
      'fontFamily fontSize fontWeight fontStyle lineHeight letterSpacing textAlign textTransform textDecoration color backgroundColor backgroundImage backgroundSize fill stroke borderTop borderRight borderBottom borderLeft borderRadius boxShadow textShadow outline opacity display position top right bottom left zIndex width height minWidth maxWidth minHeight maxHeight margin padding gap rowGap columnGap gridTemplateColumns gridTemplateRows flexDirection flexWrap justifyContent alignItems overflow objectFit objectPosition cursor backdropFilter'

    for (const e of nodes) {
      const s = getComputedStyle(e)
      const style = read(s, styleKeys)
      if (s.display.includes('grid')) {
        style.columnCount = s.gridTemplateColumns === 'none' ? 0 : s.gridTemplateColumns.split(/ (?![^()]*\))/).length
      }
      const categories = []
      if (e.matches('h1,h2,h3,h4,h5,h6,p,a,button,input,select,textarea,body,section')) categories.push(e.localName)
      if (e.matches('[role=button],a') && s.cursor === 'pointer' && e.offsetHeight >= 25) categories.push('button-like')
      if ((e.matches('a') && e.offsetHeight > 100) || /card/i.test(e.dataset.framerName || '')) categories.push('card')
      if (parts.includes(e)) categories.push('section')
      if (parseFloat(s.borderWidth) || s.getPropertyValue('--border-color')) categories.push('border')
      elements.push({
        node: id(e),
        parent: id(e.parentElement),
        label: label(e),
        categories,
        style: intern(styles, style),
        motion: intern(motions, read(s, motionKeys)),
        rendered: !!e.getClientRects().length
      })
      const colors = s => {
        for (const key of [
          'color',
          'backgroundColor',
          'backgroundImage',
          'borderTopColor',
          'borderRightColor',
          'borderBottomColor',
          'borderLeftColor',
          'fill',
          'stroke',
          'boxShadow',
          'textShadow',
          'outlineColor',
          '--border-color'
        ]) {
          const v = s.getPropertyValue(key) || s[key]
          if (v && v !== 'none') (palette[key] ??= new Set()).add(v)
        }
      }
      colors(s)
      for (const p of ['::before', '::after', ...(e.matches('input,textarea') ? ['::placeholder'] : [])]) {
        const ps = getComputedStyle(e, p)
        if (ps.content === 'none' && p !== '::placeholder') continue
        colors(ps)
        pseudo.push({
          node: id(e),
          pseudo: p,
          style: intern(styles, read(ps, styleKeys)),
          motion: intern(motions, read(ps, motionKeys))
        })
      }
      const attrs = Object.fromEntries(
        [...e.attributes]
          .filter(a => /appear|scroll|sticky|ticker|marquee|loop/i.test(a.name + ' ' + a.value) && a.name !== 'style')
          .map(a => [a.name, a.value])
      )
      if (Object.keys(attrs).length || ['fixed', 'sticky'].includes(s.position) || s.animationIterationCount.includes('infinite')) {
        markers.push({node: id(e), label: label(e), attrs, position: s.position, top: s.top})
      }
    }

    function scan(sheet, scope = []) {
      try {
        for (const r of sheet.cssRules) {
          if (r.type === 7) keyframes.push(r.cssText)
          else if (r.type === 5) faces.push(r.cssText)
          else if (r.styleSheet) scan(r.styleSheet, scope)
          else if (r.cssRules?.length) scan(r, [...scope, r.conditionText])
          else if (r.style && /transition|animation|transform|will-change|translate:|scale:|rotate:/.test(r.style.cssText)) {
            rules.push({scope, css: r.cssText})
          }
        }
      } catch (err) {
        errors.push([sheet.href, String(err)])
      }
    }
    for (const sheet of document.styleSheets) scan(sheet)

    const animations = document.getAnimations().map(a => ({
      node: id(a.effect?.target),
      name: a.animationName || a.id,
      timing: a.effect?.getTiming(),
      loop: a.effect?.getTiming().iterations === Infinity,
      frames: a.effect?.getKeyframes()
    }))

    return {
      structure: {
        title: document.title,
        sections: structure,
        interactive,
        svgDefinitions: [...document.querySelectorAll('#svg-templates svg')].map(e => e.outerHTML)
      },
      tokens: {
        fonts: [...document.fonts].map(f => ({family: f.family, status: f.status, weight: f.weight, style: f.style})),
        faces,
        palette: Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, [...v]])),
        styles: styles.map(JSON.parse),
        elements,
        pseudo
      },
      motion: {
        appear: document.getElementById('__framer__appearAnimationsContent')?.textContent || null,
        motions: motions.map(JSON.parse),
        index: 'See tokens.elements and tokens.pseudo for motion indexes. Labels are tag|id|Framer name|first class.',
        markers,
        keyframes,
        rules,
        errors,
        animations,
        scrollColumns: ['scrollY', 'timeMs', 'transform', 'opacity', 'filter', 'translate', 'scale', 'clipPath'],
        scrollSamples: Object.fromEntries(Object.entries(historyFrames).filter(([, v]) => v.length > 1))
      }
    }
  }, map)

  data.tokens.fontUrls = [...fonts]
  data.tokens.httpFailures = failures
  data.motion.hover = []

  const targets = await page.evaluate(() => {
    window.targets = [
      ...document.querySelectorAll('#main a,#main button,#main [role=button],#main [data-framer-name*="card" i]')
    ].filter(e => e.offsetHeight && (parts[0]?.contains(e) || e.offsetHeight >= 25 || e.matches('button,[role=button]')))
    window.capture = e =>
      [e, ...e.querySelectorAll('*')].map(t => {
        const s = getComputedStyle(t)
        const r = t.getBoundingClientRect()
        const o = e.getBoundingClientRect()
        return {
          label: label(t),
          x: r.x - o.x,
          y: r.y - o.y,
          width: r.width,
          height: r.height,
          ...Object.fromEntries(
            'color backgroundColor backgroundImage border borderRadius boxShadow opacity transform scale translate rotate transition transitionDuration transitionTimingFunction fill stroke filter --border-color'
              .split(' ')
              .map(k => [k, s[k] || s.getPropertyValue(k)])
          )
        }
      })
    return targets.map(e => ({node: all().indexOf(e), label: label(e), text: e.innerText, href: e.href}))
  })

  for (const [i, target] of targets.entries()) {
    await page.mouse.move(1, 1)
    await page.evaluate(
      i =>
        parts[1]?.contains(targets[i])
          ? scrollTo({top: 0, behavior: 'instant'})
          : targets[i].scrollIntoView({block: 'center', behavior: 'instant'}),
      i
    )
    await pause(300)
    const [before, x, y] = await page.evaluate(i => {
      const e = targets[i]
      const r = e.getBoundingClientRect()
      for (const fx of [0.5, 0.2, 0.8, 0.05, 0.95]) {
        for (const fy of [0.5, 0.2, 0.8]) {
          const x = r.x + r.width * fx
          const y = r.y + r.height * fy
          if (e.contains(document.elementFromPoint(x, y))) return [capture(e), x, y]
        }
      }
      return [capture(e), r.x + r.width / 2, r.y + r.height / 2]
    }, i)

    await page.evaluate(i => {
      const e = targets[i]
      window.trace = []
      e.addEventListener(
        'pointerenter',
        () => {
          const start = performance.now()
          function tick() {
            const ms = performance.now() - start
            trace.push([
              +ms.toFixed(1),
              capture(e).map(v => [v.transform, v.opacity, v.color, v.backgroundColor, v.x, v.y])
            ])
            if (ms < 760) requestAnimationFrame(tick)
          }
          tick()
        },
        {once: true}
      )
    }, i)

    await page.mouse.move(x, y)
    const start = Date.now()
    const samples = []
    for (const t of [50, 180, 400, 850]) {
      await pause(Math.max(0, t - (Date.now() - start)))
      const sample = await page.evaluate(
        ({i, before}) => {
          const e = targets[i]
          const changes = []
          capture(e).forEach((v, j) => {
            const delta = {}
            for (const [k, value] of Object.entries(v)) {
              if (value !== before[j]?.[k]) delta[k] = [before[j]?.[k], value]
            }
            if (Object.keys(delta).length) changes.push({j, label: v.label, delta})
          })
          return {
            hovered: e.matches(':hover'),
            changes,
            animations: e
              .getAnimations({subtree: true})
              .map(a => ({target: label(a.effect.target), timing: a.effect.getTiming(), frames: a.effect.getKeyframes()}))
          }
        },
        {i, before}
      )
      samples.push({ms: Date.now() - start, ...sample})
    }

    const curves = await page.evaluate(() => {
      const curves = []
      for (let j = 0; j < (trace[0]?.[1].length || 0); j++) {
        const points = trace.map(([ms, values]) => [ms, ...(values[j] || [])])
        const changes = points.filter((p, i) => !i || p.slice(1).some((v, k) => v !== points[i - 1][k + 1]))
        if (changes.length > 1) curves.push({j, lastChangeMs: changes.at(-1)[0], points: changes})
      }
      return curves
    })

    data.motion.hover.push({...target, samples, curves})
  }

  data.motion.curveColumns = [
    'ms from pointerenter',
    'transform',
    'opacity',
    'color',
    'backgroundColor',
    'relativeX',
    'relativeY'
  ]

  // Interactive check: test FAQ accordion toggle & mobile menu toggle after hover sampling
  const faqCount = await page.locator('[data-framer-name="Collapsed"]').count()
  if (faqCount > 0) {
    try {
      const collapsedLoc = page.locator('[data-framer-name="Collapsed"]').first()
      await collapsedLoc.scrollIntoViewIfNeeded()
      await pause(200)
      const beforeText = await collapsedLoc.innerText()
      await collapsedLoc.click()
      await pause(500)
      const expandedItems = await page.evaluate(() =>
        [...document.querySelectorAll('[data-framer-name="Expanded"]')].map(el => el.innerText.trim())
      )
      data.structure.interactive.faqClickTest = {clickedFirstCollapsedBefore: beforeText.trim(), expandedAfterClick: expandedItems}
    } catch (err) {
      data.structure.interactive.faqClickTest = {error: err.message}
    }
  }

  if (mode === 'mobile') {
    try {
      await page.evaluate(() => scrollTo({top: 0, behavior: 'instant'}))
      await pause(200)
      const toggle = page.locator('[data-framer-name="Light Open"], [data-framer-name="Dark Open"]').first()
      if (await toggle.count()) {
        await toggle.click()
        await pause(450)
        const menuInfo = await page.evaluate(() => {
          const links = [...document.querySelectorAll('header a[href], [role=dialog] a[href], nav a[href]')]
            .filter(a => a.offsetHeight > 0 && a.offsetWidth > 0)
            .map(a => ({text: (a.innerText || '').trim().replace(/\s+/g, ' '), href: a.href}))
          const bodyLinks = [...document.querySelectorAll('#main a[href]')]
            .filter(a => {
              const r = a.getBoundingClientRect()
              return r.top >= 0 && r.bottom <= innerHeight && a.offsetHeight > 0 && getComputedStyle(a).visibility !== 'hidden'
            })
            .map(a => ({text: (a.innerText || '').trim().replace(/\s+/g, ' '), href: a.href}))
          return {visibleNavLinks: links, visibleInViewportLinks: bodyLinks}
        })
        data.structure.interactive.mobileMenuTest = menuInfo
      }
    } catch (err) {
      data.structure.interactive.mobileMenuTest = {error: err.message}
    }
  }

  await page.close()
  return {map, data}
}

const browser = await chromium.launch(fs.existsSync(chromium.executablePath()) ? {} : {channel: 'msedge'})
try {
  const pages = await discoverSubpages(browser)
  console.log('Discovered non-home pages:', JSON.stringify(pages, null, 2))
  fs.mkdirSync(OUT_ROOT, {recursive: true})

  const indexSummary = []
  for (const entry of pages) {
    const pageDir = path.join(OUT_ROOT, entry.slug)
    fs.mkdirSync(pageDir, {recursive: true})
    const result = {url: entry.url, slug: entry.slug}
    const sectionMaps = {}

    for (const [mode, width, height] of [
      ['desktop', 1440, 900],
      ['mobile', 390, 844]
    ]) {
      console.log(`Extracting [${entry.slug}] (${mode} ${width}x${height}) -> ${entry.url}`)
      const {map, data} = await extractViewport(browser, entry, mode, width, height)
      sectionMaps[mode] = map
      for (const [key, value] of Object.entries(data)) {
        const filePath = path.join(pageDir, `${key}.json`)
        const prior = mode === 'desktop' ? {url: entry.url, slug: entry.slug} : JSON.parse(fs.readFileSync(filePath, 'utf8'))
        fs.writeFileSync(filePath, JSON.stringify({...prior, [mode]: {viewport: {width, height}, ...value}}, null, 2))
      }
    }

    indexSummary.push({slug: entry.slug, url: entry.url, sections: sectionMaps})
    console.log(`Completed [${entry.slug}]`)
  }

  fs.writeFileSync(path.join(OUT_ROOT, 'manifest.json'), JSON.stringify(indexSummary, null, 2))
  console.log('ALL DONE. Pages extracted:', indexSummary.length)
} finally {
  await browser.close()
}
