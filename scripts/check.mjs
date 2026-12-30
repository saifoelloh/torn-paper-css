// `npm run check [-- files] [--plan]`: the tests that a change can break, in Chromium. `npm test` runs all of them.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'

const args = process.argv.slice(2).filter((arg) => arg !== '--plan')
const plan = process.argv.includes('--plan')
const git = (...command) => execFileSync('git', command, { encoding: 'utf8' }).split('\n').filter(Boolean)
// Files first. From the first flag on, everything is for Playwright, values included.
const flag = args.findIndex((arg) => arg.startsWith('-'))
const options = flag < 0 ? [] : args.slice(flag)
const named = args.slice(0, args.length - options.length).map((file) => relative(process.cwd(), resolve(file)))
const files = named.length ? named : [...git('diff', '--name-only', '--no-renames', 'HEAD'), ...git('ls-files', '--others', '--exclude-standard')]

const specs = new Set()
const classes = new Set()
let sections = false // pictures of the catalogue: all of them, or those that use `classes`
let everySection = false
let demoPicture = false

const run = (...names) => names.forEach((name) => specs.add(name))
const shared = () => {
  sections = everySection = demoPicture = true
  run('button', 'consumer', 'demo', 'focus', 'frameworks', 'modes', 'navigation', 'script', 'surfaces', 'usability')
}
const component = (file) => {
  const names = existsSync(file) ? [...readFileSync(file, 'utf8').matchAll(/@utility (tp-[\w-]+)/g)].map((match) => match[1]) : []
  if (!names.length) return shared()
  sections = true
  names.forEach((name) => classes.add(name))
  run('consumer', 'focus', 'modes', 'usability')
  const uses = (path) => names.some((name) => new RegExp(`${name}(?![\\w-])`).test(readFileSync(path, 'utf8')))
  for (const spec of ['button', 'demo', 'navigation', 'script', 'surfaces']) if (uses(`tests/${spec}.spec.js`)) run(spec)
  if (readdirSync('tests/frameworks').some((name) => uses(`tests/frameworks/${name}`))) run('frameworks')
  if (uses('demo/index.html') || uses('demo/app.js')) {
    demoPicture = true
    run('demo')
  }
}

for (const file of files) {
  const spec = file.match(/^tests\/([\w-]+)\.spec\.js$/)?.[1]
  if (/^src\/components\/.+\.css$/.test(file)) component(file)
  else if (spec === 'page') sections = everySection = demoPicture = true
  else if (spec) run(spec)
  else if (file === 'demo/components.html' || file === 'demo/components.js') {
    sections = everySection = true
    run('button', 'consumer', 'focus', 'modes', 'navigation', 'usability')
  } else if (file.startsWith('demo/')) {
    demoPicture = true
    run('demo', 'modes', 'surfaces', 'usability')
  } else if (/\.md$|^docs\/|^LICENSE$|^scripts\/build-docs\.mjs$/.test(file)) run('consumer')
  else if (!/^\.git|^scripts\/(check|build-pictures)\.mjs$/.test(file)) shared()
}

// Without a reference picture Playwright fails and keeps what it sees now, change included, as the reference.
const taken = existsSync('tests/screenshots') ? readdirSync('tests/screenshots') : []
const update = options.some((option) => /^(-u|--update-snapshots)/.test(option))
const ignore = (projects) => {
  const missing = projects.filter((project) => !taken.some((name) => name.endsWith(`-${project}-${process.platform}.png`)))
  if (update || !missing.length) return []
  console.log(`No reference pictures for ${missing.join(', ')}: none are compared. CONTRIBUTING.md says how to make them.`)
  return ['--ignore-snapshots']
}

const jobs = []
if (specs.size) jobs.push({ args: [...[...specs].sort().map((name) => `${name}.spec.js`), '--project=chromium', '--grep-invert=straight line', ...(specs.has('frameworks') ? ignore(['chromium']) : [])] })
if (sections || demoPicture) {
  const only = !demoPicture ? ['-g', 'components, '] : !sections ? ['-g', ' page, '] : []
  const env = sections && !everySection ? { CLASSES: [...classes].join() } : {}
  const projects = ['mobile', 'tablet', 'desktop', 'right-to-left', 'wide']
  jobs.push({ args: ['page.spec.js', ...projects.map((name) => `--project=${name}`), ...only, ...ignore(projects)], env })
}

if (!jobs.length) console.log(files.length ? `No test covers: ${files.join(', ')}` : 'Nothing has changed.')
let failed = false
for (const { args: test, env = {} } of jobs) {
  console.log([...Object.entries(env).map(([key, value]) => `${key}=${value}`), 'playwright test', ...test].join(' '))
  if (plan) continue
  const { status } = spawnSync('npx', ['playwright', 'test', ...test, ...options], { stdio: 'inherit', env: { ...process.env, CLASSES: '', ...env } })
  failed ||= status !== 0
}
process.exitCode = failed ? 1 : 0
