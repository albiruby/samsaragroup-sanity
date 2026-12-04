/* global process, console */
import {getCliClient} from 'sanity/cli'

/**
 * Set the Menu Style on a brand document.
 *
 *   npx sanity exec scripts/set-menu-style.mjs --with-user-token -- \
 *     --style=auto --dataset=production --id=world-samsara
 */
const arg = (name, fallback) =>
  process.argv.find((value) => value.startsWith(`--${name}=`))?.split('=')[1] || fallback

const style = arg('style', 'auto')
const dataset = arg('dataset', 'production')
const id = arg('id', 'world-samsara')
const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({dataset})

await client.patch(id).set({menuStyle: style}).commit({visibility: 'sync'})

console.log(`menuStyle=${style} set on ${dataset}/${id}`)
