# PhysCraft — Virtual Physics Laboratory

**Explore Physics Through Experiment**

An advanced undergraduate virtual laboratory with four subject sections and sixteen experiments. It focuses on physical properties and experimental techniques that may require specialised instruments. All experiments are browser-based teaching simulations, not remotely operated physical instruments or certified measurements.

## Experiment catalogue

| Subject | Experiment | File |
|---|---|---|
| Solid State Physics | Hall Effect | `hall_effect.html` |
| | Determination of e/k of Silicon | `e_k_silicon.html` |
| | Band Gap by Four Probe Method | `four_probe_band_gap.html` |
| | Photoconductivity | `photoconductivity.html` |
| Thermal Physics | Determination of Stefan's Constant | `stefan.html` |
| | Thermal Conductivity by Dynamic Method | `dynamic_thermal.html` |
| | Blackbody Radiation and Planck's Law | `blackbody.html` |
| | Differential Scanning Calorimetry | `dsc.html` |
| Materials Science | Dielectric Constant and Curie–Weiss Law | `dielectric_curie_weiss.html` |
| | B–H Hysteresis Curve | `bh_curve.html` |
| | Quincke's Method | `quincke.html` |
| | Dielectric Constant of Liquids | `dielectric_liquids.html` |
| Materials Characterisation | Crystal Structure and Lattice Constant by XRD | `xrd.html` |
| | Williamson–Hall Analysis | `williamson_hall.html` |
| | Optical Band Gap by Tauc Method | `tauc.html` |
| | Normal Zeeman Effect | `zeeman.html` |

## Use and deployment

Extract the complete ZIP and keep every file and the `assets` directory together. Open `index.html` in a modern browser to try the application. Browser policies for local files can limit storage; CSV export is recommended for keeping data. For reliable storage and offline installation, host it on a static HTTPS site.

To publish on GitHub Pages, upload the **contents** of the `PhysCraft` folder to the publishing branch's root, including `.nojekyll`, `assets/`, the manifest, icons and `sw.js`. No build, server-side code, external libraries, analytics or login is required. The relative links work at a project repository path. The app is separate from PhysVerse; it can be hosted in its own repository. A first online visit is necessary for the service worker to cache the application. Installability depends on the browser. For subsequent releases, increment `CACHE` in `sw.js` and keep the cached file list current.

## Experimental workflow

Read the aim, theory and procedure; adjust the virtual controls; record individual readings or acquire a scan; inspect graphs and measured features; calculate the result; check your calculation and export observations as CSV. A teacher-reference control gives ideal model parameters separately from the calculation checks based on recorded data. New scans run in accelerated virtual time. Locked acquisition settings prevent mixing measurements taken under incompatible conditions; export and clear to make a new scan. In Tauc analysis, the exponent and fit interval can be changed without reacquiring data. All experiments attempt to retain their own observations on the current browser using local storage; clearing browser data removes these observations.

## Implementation

The original six HTML simulations retain their original scientific models and calculation code, with PhysCraft branding, navigation, responsive fixes and local storage added. The ten new simulations share `assets/models.js` (physical models and numerical analysis), `assets/lab.js` (instrument controls and results) and `assets/lab.css` (experiment layout). Catalogue pages share `assets/catalog.css`. Instrument sketches are simplified and not to scale.

The added models are idealised undergraduate teaching models. They omit many real instrument effects: calibration drift, complex geometry, scattering, background corrections, line-profile details and material-dependent effects. The XRD teaching samples provide centring clues because SC/BCC powder patterns can be ambiguous from limited peak ratios. The Williamson–Hall model uses phenomenological widths and an illustrative Gaussian instrument correction. DSC and Zeeman models do not simulate proprietary instrument operating systems. No actual measurements or instrument validation are implied. Independent subject-specialist review and a trial with students are recommended before formal assessment use.

## Validation and limitations

The supplied validation report documents numerical regression tests for the ten new models and Chromium layout/interaction tests for the 21 HTML pages. The testing environment blocked direct browser navigation to a local HTTP server. The actual HTML, CSS and scripts were therefore tested in browser fixtures, with storage and CSV download mocked; the service worker was tested separately with simulated CacheStorage and an offline network. Live hosting, real-device PWA installation, persistence and offline operation remain to be confirmed. The original six scientific models have not been independently re-audited in this release.
