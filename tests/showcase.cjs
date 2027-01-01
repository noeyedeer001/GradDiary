// Check the built preview without a runtime dependency or browser.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
process.chdir(path.resolve(__dirname, '..'))
const read = file => fs.readFileSync(file, 'utf8')
const page = read('docs/about.html')
const nodes = new Map()
function element() {
  return {
    children: [], style: {}, attrs: {},
    replaceChildren(...items) { this.children = items },
    setAttribute(key, value) { this.attrs[key] = value },
    focus() {},
    get firstChild() { return this.children[0] }
  }
}
for (const [,id] of page.matchAll(/ id="([^"]+)"/g)) {
  assert(!nodes.has(id))
  nodes.set(id, element())
}
const document = {createElement:element, getElementById:id=>nodes.get(id)}
vm.runInNewContext(page.split('<script>')[1].split('</script>')[0], {document})
function click(i) {
 nodes.get('options').children[i].onclick()
 assert.equal(nodes.get('fullGame').hidden,nodes.get('options').children.length!==1)
}
function says(line) { assert(nodes.get('message').textContent.includes(line), line) }
says('七点')
click(0); click(0); says('其中一杯我记到毕业')
click(0); click(0); click(1); says('另一杯豆浆放你桌上')
click(0); click(1); says('早八之前')
click(0); says('七点')
const routes = nodes.get('routes').children
assert.equal(routes.length, 6)
const names = new Set()
for (const b of routes) {
  b.onclick()
  assert.equal(b.attrs['aria-pressed'], 'true')
  assert.equal(routes.filter(r=>r.attrs['aria-pressed']==='true').length, 1)
  assert(nodes.get('field').textContent.startsWith(b.textContent))
  names.add(nodes.get('subject').textContent)
}
assert.equal(names.size, 6)
let total = 0
for (const f of ['README.md','README.en.md','CONTRIBUTING.md','docs/about.html','docs/index.html']) {
  const input = read(f)
  assert(input.includes('本游戏已通过同行评审，但审稿人仍建议补充实验。') || !['README.md','docs/about.html','docs/index.html'].includes(f))
  const matches = f.endsWith('.md') ? /\]\(([^)]+)\)|(?:href|src|srcset)="([^"]+)"/g : /(?:href|src)="([^"]+)"|url\((assets\/[^)]+)\)/g
  for (const [,a,b] of input.matchAll(matches)) {
    const link = (a || b).split('#')[0]
    if (!link) continue
    if (/^(https:|data:|#|\$|')/.test(link)) continue
    assert(fs.existsSync(path.join(path.dirname(f),link)),link.slice(0,120))
    total++
  }
}
console.log('Preview passed: 3 outcomes, 6 research tracks, '+total+' local references.')
