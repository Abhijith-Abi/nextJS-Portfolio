# Festival cast

The website serves the compressed files in `public/cast`. A regular Next.js build does not run Blender. All mesh and costume source lives in this directory. There are no remote models or animation services.

## Regenerate

Use Blender in background mode from the repository root. The scripts reset their own scenes. Tested with Blender 5.2.3 and gltfpack 1.3.0.

```sh
blender -b --factory-startup --python-exit-code 1 -P scripts/blender/cast.py
blender -b --factory-startup --python-exit-code 1 -P scripts/blender/wildlife.py
blender -b --factory-startup --python-exit-code 1 -P scripts/blender/gallery.py -- scripts/blender/build/gallery
npm exec --yes --package=gltfpack@1.3.0 -- sh scripts/blender/pack.sh
npm test
```

The first two commands produce uncompressed GLBs under `build/`. Append `-- santa elf` to the first command or `-- deer` to the second to iterate on individual roles. Run the full set once before rendering the gallery. The third command builds an editable five-second character study, a PNG contact sheet and transparent WebP fallback portraits. Open the uncompressed GLBs or the gallery in Blender to inspect pivots. The last export step uses meshopt compression, preserves joint names and keeps positions in floating point.

## Motion and appearance

- `studio.py` builds named meshes, converts coordinates to Blender, and bakes short-range occlusion into vertex paint. Input coordinates use Y up, +Z forward and a floor at Y zero. Left and right suffixes refer to screen sides in the rest pose.
- `portraits.py`, `wardrobe.py` and `olakkuda.py` define the human and seasonal figures. Each rigid section pivots at a joint. `wildlife.py` stores animal hierarchies directly in the GLBs.
- The gallery has its own sample keyframes. Interactive performances are driven by `components/seasons/characters/`. The site poses the models at the current story time for hand contact, guest entrances, pauses and replay. Each visit owns its geometry and materials. Repeated performers have independent transforms.
- To check the site, start the production server and run `CHROME_CHANNEL=chrome npm run test:ui` against the local port. In the site command menu, search for “festival themes” to choose a scene and return to Auto when finished.

## References

The [Blender animation exercises](https://studio.blender.org/training/animation-fundamentals/5d69afaebdd59b8da08f9f99/) informed the motion studies. The [Blender glTF guide](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html) describes the exchange format. [Kerala Tourism's Theyyam gallery](https://www.keralatourism.org/photo-gallery/theyyam-divine-face-north-keralas-living-ritual/3116/) informed the ceremonial headgear and face paint. The figures are original interpretations for small screens.
