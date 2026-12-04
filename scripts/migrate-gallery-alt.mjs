/* global process, console */
import {getCliClient} from 'sanity/cli'

/**
 * One-off gallery migration:
 * - converts legacy bare images to galleryItem objects with alt/decorative
 * - removes the wrong-brand Acasa image from the Svarga gallery
 *
 * Usage:
 *   npx sanity exec scripts/migrate-gallery-alt.mjs --with-user-token -- \
 *     --dataset=staging --apply
 */
const arg = (name, fallback) =>
  process.argv.find((value) => value.startsWith(`--${name}=`))?.split('=')[1] || fallback

const dataset = arg('dataset', 'staging')
const apply = process.argv.includes('--apply')
const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({dataset})

const WRONG_SVARGA_ASSET =
  'image-08f6885c580e3848c8e9f9c6364b4bb7eabb36bd-1920x1440-webp'

const worlds = await client.fetch('*[_type == "world"]{_id, gallery}')

for (const world of worlds) {
  const before = world.gallery || []

  const converted = before.map((item) => {
    if (item?._type === 'galleryItem' && item.image?.asset) {
      return {...item, alt: item.alt || '', decorative: item.decorative ?? true}
    }

    if (item?.asset) {
      return {
        _key: item._key,
        _type: 'galleryItem',
        image: {
          _type: 'image',
          asset: item.asset,
          ...(item.hotspot ? {hotspot: item.hotspot} : {}),
          ...(item.crop ? {crop: item.crop} : {}),
        },
        alt: '',
        decorative: true,
      }
    }

    return item
  })

  const cleaned =
    world._id === 'world-svarga'
      ? converted.filter((item) => {
          const ref = item?.image?.asset?._ref || item?.asset?._ref
          return ref !== WRONG_SVARGA_ASSET
        })
      : converted

  const changed = JSON.stringify(before) !== JSON.stringify(cleaned)
  console.log(
    `${dataset}/${world._id}: ${before.length} -> ${cleaned.length} items${changed ? ' (changed)' : ''}`
  )

  if (apply && changed) {
    await client.patch(world._id).set({gallery: cleaned}).commit({visibility: 'sync'})
  }
}

console.log(apply ? 'Applied.' : 'Dry run only. Add --apply to write.')
