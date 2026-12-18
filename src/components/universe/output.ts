import type { RawShaderMaterial } from 'three';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { outputHead, outputTail } from './shaders';

/** three's output step with the warp's fringe, the dark corners and the grain spliced in. */
export function makeOutput() {
  const pass = new OutputPass();
  const warp = { value: 0 };
  const seed = { value: 0 };
  Object.assign(pass.uniforms, { warp, seed });
  const material = (pass as unknown as { material: RawShaderMaterial }).material;
  const source = material.fragmentShader;
  const body = source
    .slice(0, source.lastIndexOf('}'))
    .replace(/void main\(\) \{/, outputHead)
    .replace('texture2D( tDiffuse, vUv )', 'pulled( tDiffuse, vUv )');
  material.fragmentShader = body + outputTail;
  return { pass, warp, seed };
}
