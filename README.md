# Coaster maker

Design drink coasters in your browser, turn them round in 3D, and save them ready for 3D printing.

**[Open the app](https://kevin3dee.github.io/coaster-maker/)**

![Coaster maker with a coaster in the preview](docs/screenshot.png)

## What it does

- 16 shapes, or one that follows your own artwork, and 16 ready-made designs
- Your own pictures, 3D models (STL, OBJ, 3MF, GLB, PLY) and fonts, plus text, icons and flags
- Raised rims, a drip groove and surface patterns
- Pockets underneath for stick-on feet or a sheet of cork
- Sets of up to 12, with a different picture or colour on each coaster
- A container made to fit the set: open stand, pillars, box with a lid or upright rack
- Saves one coaster, the set or the container, as 3MF with colours kept, STL or STL per colour, plus a picture

Uploads and saved designs stay in your browser. Nothing is sent to a server.

## Run it on your own computer

Browsers won't load the separate files straight from disk, so serve the folder:

```
python -m http.server 8000
```

Then open http://localhost:8000. There is no build step.

## Source files

| File | What's in it |
| --- | --- |
| `index.html` | Page and styles |
| `app.js` | Panels, undo, saving and loading |
| `viewer.js` | 3D preview and scenes |
| `core.js` | Geometry, picture tracing, STL and 3MF files |
| `art.js` | Pictures, lettering and model files |
| `shapes.js`, `icons.js`, `flags.js`, `model.js` | Outlines and patterns, icons, flags, ready-made designs |

## Credits

Built with [three.js](https://threejs.org), [Manifold](https://github.com/elalish/manifold), [fflate](https://github.com/101arrowz/fflate) and fonts from Google Fonts. Their licences are in [THIRD-PARTY.md](THIRD-PARTY.md).

## More makers

See [kevin3dee.github.io](https://kevin3dee.github.io/) for my other apps, and [MakerWorld](https://makerworld.com/en/@kevin3dee) for models that are ready to print.
