// Les photos de l'île pour les écrans sans 3D : la carte vue de haut (img/ile-vue.webp) et les objets (img/ile-*.webp).
// Lancer un serveur à la racine du site, puis : node tools/ile_photo.js http://localhost:8123/ [vue|objets]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const [, , SITE = 'http://localhost:8123/', QUOI = 'vue objets'] = process.argv, IMG = path.join(__dirname, '..', 'img');
const OBJETS = { couronne: [.35, .22], piece: [.5, .1], capitaine: [.3, .1], crabe: [0, .12], navette: [.7, .25], marche: [.25, .2], cochon: [.45, .15], marmite: [.4, .3], coffre: [.45, .25], loterie: [.25, .08], temple: [.6, .25], roue: [.4, .08], dauphin: [.2, .1] };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 400 } }); p.on('pageerror', e => console.log(e.stack)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.route('**/photo.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' })); await p.goto(SITE + 'photo.html');
  const garder = (n, u) => { fs.writeFileSync(path.join(IMG, `ile-${n}.webp`), Buffer.from(u.split(',')[1], 'base64')); console.log(n, Math.round(u.length * .75 / 1024), 'Ko'); };
  await p.evaluate(async () => {
    const T = await import('/vendor/three.mjs'), { decorReflete } = await import('/js/studio-lumiere.js'); const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
    const env = new T.PMREMGenerator(R).fromScene(decorReflete(), .03).texture; Object.assign(window, { T, R, env, sortir(l, h, q) { const c = document.createElement('canvas'); c.width = l; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(R.domElement, 0, 0, l, h); return c.toDataURL('image/webp', q); } });
  });
  if (QUOI.includes('vue')) garder('vue', await p.evaluate(async () => {
    const { creerIle3d } = await import('/js/studio-ile.js'), { VUE } = await import('/js/ile-carte2d.js'), ile = await creerIle3d(R, { env, heure: () => 1e12, immobile: () => true, fete() { } }); R.setSize(2560 * 1.25, 2560 * 1.25 / VUE.a); ile.regler(2560, 2560 / VUE.a, 1, { foule: 1, ombre: 1 }); await ile.photo(VUE, R); return sortir(2560, Math.round(2560 / VUE.a), .8);
  }));
  if (QUOI.includes('objets')) {
    for (const n in OBJETS) garder(n, await p.evaluate(async ([n, [ry, rx]]) => {
      const { chargerFormes, forme } = await import('/js/formes3d.js'); await chargerFormes(['i-' + n, 'i-nacelle']); const S = new T.Scene(), g = forme('i-' + n, { ombre: 1 }); S.environment = env; S.environmentIntensity = .7; const l = new T.DirectionalLight('#FFEFCF', 2.6); l.position.set(-4, 7, 6); S.add(g, l, new T.HemisphereLight('#DDF0FF', '#C9A97A', .8));
      if (n === 'roue') for (let i = 0; i < 10; i++) { const c = forme('i-nacelle', { eq: ['#E5342B', '#FFC61A', '#2F6BFF', '#12A86B', '#8B46FF'][i % 5] }), b = i * Math.PI / 5; c.position.set(4.3 * Math.cos(b), 5.6 + 4.3 * Math.sin(b), 0); g.add(c); }
      const B = new T.Box3().setFromObject(g), m = B.getCenter(new T.Vector3()), t = B.getSize(new T.Vector3()), r = t.length() / 2, c = new T.PerspectiveCamera(24, 1, .1, 400), d = r / Math.sin(12 * Math.PI / 180); c.position.set(m.x + Math.sin(ry) * Math.cos(rx) * d, m.y + Math.sin(rx) * d, m.z + Math.cos(ry) * Math.cos(rx) * d); c.lookAt(m); R.setSize(1200, 1200); R.setClearColor(0, 0); R.render(S, c);
      const k = document.createElement('canvas'); k.width = k.height = 1200; const x = k.getContext('2d'); x.drawImage(R.domElement, 0, 0); const D = x.getImageData(0, 0, 1200, 1200).data; let a = 1200, e = 0, h = 1200, f = 0; for (let y = 0; y < 1200; y++) for (let u = 0; u < 1200; u++) if (D[(y * 1200 + u) * 4 + 3] > 20) { a = Math.min(a, u); e = Math.max(e, u); h = Math.min(h, y); f = Math.max(f, y); }
      const z = Math.max(e - a, f - h) * 1.04, o = document.createElement('canvas'); o.width = o.height = 320; const y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(k, (a + e) / 2 - z / 2, (h + f) / 2 - z / 2, z, z, 0, 0, 320, 320); return o.toDataURL('image/webp', .86);
    }, [n, OBJETS[n]]));
  }
  await b.close();
})();
