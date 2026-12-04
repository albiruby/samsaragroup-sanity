/* global process, console */
import fs from 'node:fs'
import path from 'node:path'
import {getCliClient} from 'sanity/cli'

/**
 * Upload the Grove menu pages to Sanity and attach them to the Grove world.
 *
 *   npx sanity exec scripts/upload-grove-menu.mjs --with-user-token -- \
 *     --dataset=production --dir="C:\path\to\grove-menu" --apply
 *
 * Without --apply this only prints the plan.
 */
const arg = (name, fallback) =>
  process.argv.find((value) => value.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ||
  fallback

const dataset = arg('dataset', 'production')
const dir = arg('dir')
const id = arg('id', 'world-grove')
const prefix = arg('prefix', 'grove-menu')
const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({dataset})

if (!dir) {
  throw new Error('Missing --dir pointing to the folder with grove-menu-*.webp files')
}

const labels = [
  'Cover',
  'Mains',
  'Toast',
  'Sides 1',
  'Sides 2',
  'Coffee 1',
  'Coffee 2',
  'Fruit Punch 1',
  'Fruit Punch 2',
  'Milk Based',
  'Tea Based',
]

const files = fs
  .readdirSync(dir)
  .filter((file) => new RegExp(`^${prefix}-\\d+\\.webp$`).test(file))
  .sort((a, b) => a.localeCompare(b, undefined, {numeric: true}))

if (files.length !== labels.length) {
  throw new Error(`Expected ${labels.length} files, found ${files.length} in ${dir}`)
}

console.log(`${dataset}/${id}: ${files.length} panels`)
for (const [index, file] of files.entries()) {
  console.log(`  ${String(index + 1).padStart(2, '0')}  ${file}  -> ${labels[index]}`)
}

if (!apply) {
  console.log('Dry run only. Add --apply to upload and patch.')
  process.exit(0)
}

const panels = []

for (const [index, file] of files.entries()) {
  const filename = path.basename(file)
  const existing = await client.fetch(
    `*[_type == "sanity.imageAsset" && originalFilename == $filename][0]{_id}`,
    {filename}
  )

  let assetId = existing?._id
  if (assetId) {
    console.log(`reuse asset ${assetId} for ${filename}`)
  } else {
    const asset = await client.assets.upload('image', fs.readFileSync(path.join(dir, file)), {
      filename,
      contentType: 'image/webp',
    })
    assetId = asset._id
    console.log(`uploaded ${filename} -> ${assetId}`)
  }

  panels.push({
    _key: `${prefix}-${String(index + 1).padStart(2, '0')}`,
    _type: 'menuPanel',
    tabLabel: labels[index],
    alt: '',
    image: {
      _type: 'image',
      asset: {_type: 'reference', _ref: assetId},
    },
  })
}

await client.patch(id).set({menuPanels: panels}).commit({visibility: 'sync'})
console.log(`patched ${dataset}/${id} with ${panels.length} menu panels`)
