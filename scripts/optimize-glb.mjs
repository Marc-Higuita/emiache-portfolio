// Shrinks GLB textures (max 1024px, WebP) without touching geometry or animation.
// usage: node scripts/optimize-glb.mjs in.glb out.glb
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { textureCompress, dedup, prune } from '@gltf-transform/functions'
import sharp from 'sharp'
const [, , input, output] = process.argv
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const doc = await io.read(input)
await doc.transform(dedup(), prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 88 }))
await io.write(output, doc)
