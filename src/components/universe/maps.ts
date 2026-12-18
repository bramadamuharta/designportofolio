import {
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
  type WebGLRenderer,
} from 'three';
import type { TextureKey } from './textures';

/** Loads the planet maps a scene asks for. */
export async function loadMaps<Key extends TextureKey>(
  urls: Record<Key, string>,
  renderer: WebGLRenderer,
): Promise<Record<Key, Texture>> {
  const loader = new TextureLoader();
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const entries = await Promise.all(
    (Object.entries(urls) as Array<[Key, string]>).map(async ([key, url]) => {
      const texture = await loader.loadAsync(url);
      // The clouds are read as cover (grey values), every other map is colour.
      if (key !== 'clouds') texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = anisotropy;
      if (key === 'clouds') texture.wrapS = RepeatWrapping;
      return [key, texture] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<Key, Texture>;
}
