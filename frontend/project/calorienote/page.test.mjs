import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8')
}

test('完整构建包含热量笔记', () => {
  assert.match(JSON.parse(read('../../package.json')).scripts['build:all'], /npm run build calorienote\b/)
})

test('初始 HTML 说明开发状态，只链接回作品列表', () => {
  const html = read('./index.html')
  assert.match(html, /<title>热量笔记 · iPhone 饮食记录（开发中）<\/title>/)
  assert.match(html, /name="description"\s+content="热量笔记[^"<>]*开发中[^"<>]*"/)
  assert.match(html, /<h1[^>]*>热量笔记<\/h1>/)
  const intro = html.split('<body')[1]?.split('<figure')[0].replace(/<[^>]+>/g, '') ?? ''
  assert.ok(intro.includes('在 iPhone 上记饮食和体重。'))
  assert.ok(html.includes('未填的记录不计入当天的热量总和'))
  assert.ok(intro.includes('正在开发中 · 预计近期上架 App Store'))
  assert.deepEqual([...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]), ['/hub/products'])
  assert.doesNotMatch(html, /<(?:script|button|form|input)\b|已上架|立即下载|apps\.apple\.com/i)
})

test('示例只合计已知热量', () => {
  const figure = read('./index.html').match(/<figure\b[^>]*>([\s\S]*?)<\/figure>/)?.[1] ?? ''
  const text = figure.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  for (const item of ['开发中界面 · 示例数据', '豆浆一杯 未填', '鸡蛋三明治 320', '香蕉一根 130',
    '已知热量 450 kcal', '1 笔热量未填，未计入']) assert.ok(text.includes(item), item)
  assert.doesNotMatch(text, /剩余|超出|豆浆一杯 0/)
})
