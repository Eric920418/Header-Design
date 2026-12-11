import {readdir} from 'node:fs/promises'
import {join, relative, sep} from 'node:path'
import {fileURLToPath} from 'node:url'

export async function listStaticAssetPaths(publicDir) {
 const entries = await readdir(publicDir, {withFileTypes: true, recursive: true})
 return entries.filter(entry => entry.isFile()).map(entry => (
  '/' + relative(publicDir, join(entry.parentPath, entry.name)).split(sep).join('/')
 )).sort()
}

export async function loadStaticAssetPaths() {
 // Standalone CMS scripts have access to the source checkout.
 const publicDir = fileURLToPath(new URL('../../../public/', import.meta.url))
 return new Set(await listStaticAssetPaths(publicDir))
}
