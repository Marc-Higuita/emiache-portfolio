// node scripts/slim-model.mjs in.glb out.glb 1024 84 : same model, smaller download (needs meshoptimizer installed)
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { dedup, reorder, quantize, prune, resample, textureCompress, meshopt, weld } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import sharp from 'sharp'
await MeshoptEncoder.ready; await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
const [,, src, dst, max, q] = process.argv
const d = await io.read(src)
const big = d.getRoot().listTextures().map((t) => t.getSize()?.join('x'))
// clips nobody plays on the page
if (/emiache/.test(src)) d.getRoot().listAnimations().filter((a) => /Mac Session/.test(a.getName())).forEach((a) => a.dispose())
await d.transform(dedup(), weld(), resample(), prune({ keepLeaves: true, keepAttributes: false }),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+max, +max], quality: +q }),
  reorder({ encoder: MeshoptEncoder, target: 'size' }),
  // positions stay as they are : the page scales and measures some of these nodes
  quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 13, pattern: /^(?!POSITION)/ }))
d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
await io.write(dst, d)
console.log(dst, [...new Set(big)].join(' '))
