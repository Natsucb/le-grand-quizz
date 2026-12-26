// Liaison temps réel entre le maître du jeu et les autres écrans.
// Deux chemins en parallèle : WebRTC (PeerJS) et MQTT sur WebSocket. Chaque message part sur tous
// les chemins disponibles, le destinataire ignore les doublons : si l'un tombe, l'autre suffit.
const surcharge = (() => { try { return JSON.parse(localStorage.getItem('lgq-net')) || {}; } catch { return {}; } })();
const MQTT = surcharge.mqtt || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const PEER = surcharge.peer || {};
const PRE = 'legrandquizz-v1-';
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const enc = new TextEncoder(), dec = new TextDecoder();

/* ---------- mini-client MQTT 3.1.1 (QoS 0) ---------- */
function mqtt(url, sujet, recu, etat) {
  let ws, ouvert = false, tampon = new Uint8Array(0), ping, essai = 0, fini = false;
  const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const paquet = (type, corps) => {
    const l = []; let n = corps.length;
    do { let o = n % 128; n = n >> 7; if (n) o |= 128; l.push(o); } while (n);
    const p = new Uint8Array(1 + l.length + corps.length); p[0] = type; p.set(l, 1); p.set(corps, 1 + l.length); return p;
  };
  function lire() {
    for (;;) {
      if (tampon.length < 2) return;
      let n = 0, m = 1, i = 1, o;
      do { if (i >= tampon.length) return; o = tampon[i++]; n += (o & 127) * m; m *= 128; } while (o & 128);
      if (tampon.length < i + n) return;
      const type = tampon[0] >> 4, qos = (tampon[0] >> 1) & 3, corps = tampon.slice(i, i + n); tampon = tampon.slice(i + n);
      if (type === 2) {
        if (corps[1] !== 0) { ws.close(); return; }
        ws.send(paquet(0x82, new Uint8Array([0, 1, ...str(sujet), 0])));
      } else if (type === 9) { ouvert = true; essai = 0; etat(true); }
      else if (type === 3) { const lt = (corps[0] << 8) | corps[1]; recu(dec.decode(corps.slice(2 + lt + (qos ? 2 : 0)))); }
    }
  }
  function ouvrir() {
    if (fini) return;
    try { ws = new WebSocket(url, 'mqtt'); } catch { return; }
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => {
      ws.send(paquet(0x10, new Uint8Array([...str('MQTT'), 4, 2, 0, 40, ...str('lgq' + uid())])));
      clearInterval(ping); ping = setInterval(() => ws.readyState === 1 && ws.send(new Uint8Array([0xC0, 0])), 20000);
    };
    ws.onmessage = e => { const b = new Uint8Array(e.data), t = new Uint8Array(tampon.length + b.length); t.set(tampon); t.set(b, tampon.length); tampon = t; lire(); };
    ws.onclose = () => { clearInterval(ping); tampon = new Uint8Array(0); if (ouvert) etat(false); ouvert = false; if (!fini) setTimeout(ouvrir, Math.min(15000, 1500 * 2 ** essai++)); };
    ws.onerror = () => {};
  }
  ouvrir();
  return {
    ok: () => ouvert,
    envoyer(vers, texte) { if (ouvert && ws.readyState === 1) ws.send(paquet(0x30, new Uint8Array([...str(vers), ...enc.encode(texte)]))); },
    fermer() { fini = true; ws && ws.close(); },
    reveiller() { if (!ouvert && ws && ws.readyState > 1) { essai = 0; ouvrir(); } }
  };
}

function filtreDoublons() {
  const vus = new Set();
  return id => { if (vus.has(id)) return false; vus.add(id); if (vus.size > 800) vus.delete(vus.values().next().value); return true; };
}

/* ---------- maître du jeu ---------- */
export function creerHote(code, { message, etat }) {
  const neuf = filtreDoublons(), liens = new Map(); let peer, fini = false;
  const base = PRE + code;
  const recu = brut => { let m; try { m = typeof brut === 'string' ? JSON.parse(brut) : brut; } catch { return; } if (m && m.i && m.de && neuf(m.i)) message(m.de, m); };
  const maj = () => etat({ peer: !!(peer && peer.open), mqtt: ponts.some(p => p.ok()) });
  const ponts = MQTT.map(u => mqtt(u, base + '/h', recu, () => maj()));
  function ouvrirPeer() {
    if (fini || !window.Peer) return;
    const p = peer = new window.Peer(base, { debug: 0, ...PEER });
    p.on('open', maj);
    p.on('connection', c => {
      c.on('data', d => { let m; try { m = JSON.parse(d); } catch { return; } if (m && m.de) { liens.set(m.de, c); } recu(m); });
      c.on('close', () => liens.forEach((v, k) => v === c && liens.delete(k)));
    });
    p.on('disconnected', () => { maj(); if (!fini && peer === p) setTimeout(() => { if (peer === p && !p.destroyed && p.disconnected) p.reconnect(); }, 2000); });
    // L'identifiant reste pris quelques secondes après un rechargement : on réessaie.
    p.on('error', e => { if (['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type) && !p.open) { p.destroy(); if (peer === p) setTimeout(ouvrirPeer, 3000); } maj(); });
  }
  ouvrirPeer();
  return {
    /** direct : gros message, un seul chemin suffit si la liaison directe est ouverte. */
    envoyer(cid, m, direct) {
      const t = JSON.stringify({ ...m, i: uid() }), c = liens.get(cid);
      if (c && c.open) { try { c.send(t); if (direct) return; } catch {} }
      ponts.forEach(p => p.envoyer(base + '/c/' + cid, t));
    },
    /** Prévient un autre maître du jeu ouvert sur la même partie. */
    annoncer(m) { const t = JSON.stringify({ ...m, de: 'mj', i: uid() }); ponts.forEach(p => p.envoyer(base + '/h', t)); },
    reveiller() { ponts.forEach(p => p.reveiller()); if (peer && peer.disconnected && !peer.destroyed) peer.reconnect(); },
    fermer() { fini = true; ponts.forEach(p => p.fermer()); peer && peer.destroy(); }
  };
}

/* ---------- équipes et écran TV ---------- */
export function creerClient(code, cid, { message, etat }) {
  const neuf = filtreDoublons(); const base = PRE + code;
  let peer, conn, fini = false, dernier = 0, decalage = 0, meilleur = 1e9, origine, enLigne = false;
  const recu = brut => {
    let m; try { m = JSON.parse(brut); } catch { return; }
    if (!m || !m.i || !neuf(m.i)) return;
    if (m.t === 'releve') return message(m); // un appareil qui veut reprendre la partie : ce n'est pas encore le maître du jeu
    dernier = Date.now(); if (!enLigne) { enLigne = true; etat(true); }
    if (m.t === 'pong') { // synchronisation d'horloge : on garde la mesure au plus petit aller-retour
      if (m.o !== origine) { origine = m.o; meilleur = 1e9; } // autre appareil, autre horloge
      const rtt = Date.now() - m.c; if (rtt <= meilleur + 4) { meilleur = Math.min(meilleur, rtt); decalage = m.h - (m.c + rtt / 2); }
    } else message(m);
  };
  const ponts = MQTT.map(u => mqtt(u, base + '/c/' + cid, recu, ok => ok && ping()));
  function relier() {
    if (fini || !peer || peer.destroyed || !peer.open || (conn && conn.open)) return;
    if (conn) { try { conn.close(); } catch {} }
    const c = conn = peer.connect(base, { reliable: true });
    c.on('open', () => ping()); c.on('data', recu);
  }
  function ouvrirPeer() {
    if (fini || !window.Peer) return;
    const p = peer = new window.Peer({ debug: 0, ...PEER });
    p.on('open', relier);
    p.on('disconnected', () => setTimeout(() => { if (!fini && !p.destroyed && p.disconnected) p.reconnect(); }, 2000));
    p.on('error', e => { if (e.type !== 'peer-unavailable' && !p.open) { p.destroy(); if (peer === p) setTimeout(ouvrirPeer, 4000); } });
  }
  function envoyer(m) {
    const t = JSON.stringify({ ...m, de: cid, i: uid() });
    if (conn && conn.open) { try { conn.send(t); } catch {} }
    ponts.forEach(p => p.envoyer(base + '/h', t));
  }
  const ping = () => envoyer({ t: 'ping', c: Date.now() });
  ouvrirPeer();
  const h1 = setInterval(ping, 2500), h2 = setInterval(relier, 5000);
  const h3 = setInterval(() => { if (enLigne && Date.now() - dernier > 9000) { enLigne = false; etat(false); } }, 1000);
  const reveil = () => { if (document.visibilityState === 'visible') { ponts.forEach(p => p.reveiller()); if (peer && peer.disconnected && !peer.destroyed) peer.reconnect(); relier(); ping(); } };
  document.addEventListener('visibilitychange', reveil); window.addEventListener('online', reveil);
  return {
    envoyer, heureHote: () => Date.now() + decalage, enLigne: () => enLigne, silence: () => Date.now() - dernier,
    fermer() { fini = true; [h1, h2, h3].forEach(clearInterval); ponts.forEach(p => p.fermer()); peer && peer.destroy(); document.removeEventListener('visibilitychange', reveil); window.removeEventListener('online', reveil); }
  };
}
