# How the profile is drawn

Every picture on [the profile](https://github.com/Nobody-KnowsBetter) is an SVG written by the code in this folder. GitHub blocks scripts in a README, so [Motion](https://motion.dev)'s spring solver runs here, at build time, and its curves are saved inside the pictures as keyframes.

```bash
npm install
npm run build      # draws ../assets and writes ../README.md
npm run preview    # shows the result in a page laid out like GitHub
```

Change the words in `src/readme.js`, not in `../README.md`: a build overwrites that file.

| File | What it draws |
| :-- | :-- |
| `src/laptop.js`, `src/hero.js` | The laptop, and how it comes apart |
| `src/tiles/engageiq.js` | Camera: a cockpit display with a 468-point face |
| `src/tiles/hauntshell.js` | Screen: a dithered ghost on an amber tube |
| `src/tiles/codesage.js` | Keyboard: keys that print a code review |
| `src/tiles/docguard.js` | Processor: a circuit board that carries one changed number to the docs |
| `src/tiles/infrabay.js` | Graphics: a blueprint that turns into a house |
| `src/tiles/accord.js` | Memory: the bytes that broke a server |
| `src/tiles/worldquant.js` | Antenna: a word that only exists while it moves |
| `src/model.js` | The 3D model at the bottom of the page |

Each picture has a second version for phones, and all of them hold still for visitors who turned motion off.

## Credits

The face is the canonical face model from [MediaPipe](https://github.com/google-ai-edge/mediapipe), unchanged, under the [Apache License 2.0](data/LICENSE-APACHE-2.0.txt). The typefaces are Host Grotesk, Martian Mono, Geist Mono, B612 Mono, Share Tech Mono and Departure Mono (SIL Open Font License).
