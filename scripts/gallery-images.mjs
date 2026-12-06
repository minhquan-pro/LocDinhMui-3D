import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { GALLERY } from '../src/data/gallery.js'
import { LICH_TET } from '../src/data/lichTet.js'
import { CUSTOMS } from '../src/data/customs.js'
import { XUA_NAY, imageId } from '../src/data/xuaNay.js'
import { AM_THUC, imageId as amThucId } from '../src/data/amThuc.js'

const WIDTHS = [640, 1280, 1920]
const [srcDir, set = 'gallery'] = process.argv.slice(2)
const SETS = {
  gallery: { items: GALLERY, json: 'gallery-images.json' },
  lich: { items: LICH_TET.map((m) => ({ id: `lich-${m.id}`, ...m.photo })), json: 'lich-images.json' },
  customs: { items: CUSTOMS.map((c) => ({ id: `phong-tuc-${c.id}`, ...c.photo })), json: 'customs-images.json' },
  'xua-nay': { items: XUA_NAY.flatMap((p) => ['xua', 'nay'].map((era) => ({ id: imageId(p, era), ...p[era] }))), json: 'xua-nay-images.json', widths: [480, 960, 1440] },
  'am-thuc': { items: AM_THUC.map((r) => ({ id: amThucId(r), ...r.photo })), json: 'am-thuc-images.json', widths: [480, 960, 1440] },
}
if (!srcDir || !SETS[set]) {
  console.error('usage: node scripts/gallery-images.mjs <source-dir> [gallery|lich|customs|xua-nay|am-thuc]')
  process.exit(1)
}

const root = resolve(import.meta.dirname, '..')
const outDir = join(root, 'public/gallery')
const tmp = mkdtempSync(join(tmpdir(), 'gallery-'))
mkdirSync(outDir, { recursive: true })

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString()
const even = (n) => Math.floor(n / 2) * 2

function probe(file) {
  const [w, h] = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file])
    .trim()
    .split(',')
    .map(Number)
  return { w, h }
}

function cropBox({ w, h }, { aspect, focusX = 0.5, focusY = 0.5 }) {
  const [a, b] = aspect.split('/').map(Number)
  const ratio = a / b
  const cw = even(w / h > ratio ? h * ratio : w)
  const ch = even(w / h > ratio ? h : w / ratio)
  const x = even(Math.min(Math.max(focusX * w - cw / 2, 0), w - cw))
  const y = even(Math.min(Math.max(focusY * h - ch / 2, 0), h - ch))
  return { cw, ch, x, y }
}

assert.deepEqual(cropBox({ w: 6000, h: 4000 }, { aspect: '1/1' }), { cw: 4000, ch: 4000, x: 1000, y: 0 })
assert.deepEqual(cropBox({ w: 3000, h: 4500 }, { aspect: '3/4', focusY: 1 }), { cw: 3000, ch: 4000, x: 0, y: 500 })

const images = {}
for (const item of SETS[set].items) {
  const file = join(srcDir, item.src)
  const { cw, ch, x, y } = cropBox(probe(file), item.crop)
  const crop = `crop=${cw}:${ch}:${x}:${y}`
  const widths = (SETS[set].widths ?? WIDTHS).filter((w) => w <= cw)
  for (const w of widths) {
    const png = join(tmp, `${item.id}-${w}.png`)
    run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', `${crop},scale=${w}:-2:flags=lanczos`, png])
    run('ffmpeg', ['-v', 'error', '-y', '-i', png, '-c:v', 'libsvtav1', '-crf', '35', '-frames:v', '1', '-pix_fmt', 'yuv420p', join(outDir, `${item.id}-${w}.avif`)])
    run('cwebp', ['-quiet', '-q', '75', png, '-o', join(outDir, `${item.id}-${w}.webp`)])
  }
  const tiny = join(tmp, `${item.id}-lqip.png`)
  const tinyWebp = join(tmp, `${item.id}-lqip.webp`)
  run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', `${crop},scale=20:-2`, tiny])
  run('cwebp', ['-quiet', '-q', '40', tiny, '-o', tinyWebp])
  const top = widths.at(-1)
  images[item.id] = {
    w: top,
    h: even((top * ch) / cw),
    widths,
    lqip: `data:image/webp;base64,${readFileSync(tinyWebp).toString('base64')}`,
  }
  console.log(item.id, `${cw}x${ch}`, widths.join(','))
}

writeFileSync(join(root, 'src/data', SETS[set].json), JSON.stringify(images, null, 2) + '\n')
rmSync(tmp, { recursive: true })
