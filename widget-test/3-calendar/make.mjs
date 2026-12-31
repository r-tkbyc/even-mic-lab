// 使い方: node make.mjs   (このフォルダの JSON を作り直す。引数 = 別の公開URL)
import { writeFileSync } from 'node:fs'
const base = process.argv[2] ?? 'https://r-tkbyc.github.io/even-mic-lab/widget-test/3-calendar/'
const out = process.argv[3] ?? '.'
const Y = 2027, M = 1, D = 20
const fw = n => String(n).padStart(2, ' ').replace(/ /g, '　').replace(/\d/g, c => String.fromCharCode(c.charCodeAt(0) + 0xFEE0))
const E = '　　'
const first = new Date(Y, M - 1, 1).getDay(), days = new Date(Y, M, 0).getDate()
const cells = Array.from({ length: 42 }, (_, i) => i < first || i >= first + days ? E : fw(i - first + 1))
const weeks = Array.from({ length: 6 }, (_, w) => cells.slice(w * 7, w * 7 + 7).join(' ').trimEnd() || ' ')
const idx = first + D - 1, week = Math.floor(idx / 7), col = idx % 7
const mark = [...Array(col).fill(E), D < 10 ? '　＿' : '＿＿'].join(' ')
const data = {
  month: [`Jan ${D}, ${Y}`, 'Ｓｕ Ｍｏ Ｔｕ Ｗｅ Ｔｈ Ｆｒ Ｓａ', ...weeks].join('\n'),
  under: '\n'.repeat(2 + week) + mark,
}
for (let w = 0; w < 6; w++) data[`u${w}`] = w === week ? mark : ' '
const box = (containerID, containerName, xPosition, yPosition, width, height) =>
  ({ containerID, containerName, xPosition, yPosition, width, height, content: '' })
const view = textObject => ({ containerTotalNum: textObject.length, textObject, imageObject: [] })
const layout = {
  // Card: 月表と同じ大きさの枠を重ね、\n で下線の行を合わせる
  card: view([box(1, 'month', 0, 32, 352, 224), box(2, 'under', 0, 32, 352, 224)]),
  // Expanded: 週ごとの細い枠を座標で重ねる
  expanded: view([box(1, 'month', 112, 32, 352, 224),
    ...[0, 1, 2, 3, 4, 5].map(w => box(w + 2, `u${w}`, 112, 32 + 28 * (w + 2), 352, 28))]),
}
const keys = Object.keys(data), url = base + 'data.json'
const manifest = {
  layout: 'layout.json', config: {}, interval: { seconds: 60 },
  data: { interval: 60, endpoint: url, request: { method: 'GET', url },
    responseMap: Object.fromEntries(keys.map(k => [k, `$.${k}`])) },
  defaultData: { config: {}, response: Object.fromEntries(keys.map(k => [k, k === 'month' ? 'Loading...' : ' '])) },
  bindings: Object.fromEntries(keys.map(k => [k, { from: `data.${k}` }])),
}
const save = (f, o) => writeFileSync(`${out}/${f}`, JSON.stringify(o, null, 2) + '\n')
save('data.json', data); save('widget/layout.json', layout); save('widget/manifest.json', manifest)
writeFileSync(`${out}/index.html`, '<!doctype html><html lang="ja"><meta charset="utf-8"><title>Widget test 3</title><p>ウィジェットの実験 3 (カレンダー)</p></html>\n')
for (const k of keys) console.log(k, Buffer.byteLength(data[k]), 'bytes')
console.log(data.month)
