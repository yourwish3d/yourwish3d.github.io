/* Your Wish 3D – Bestellmenü (Ausführung, Hauptfarbe, Schrift-/Logofarbe, Wunschtext), Warenkorb und Kasse mit PayPal + Karte.
   Kein Server nötig: PayPal schickt Kimberley nach jeder Zahlung eine Mail mit allen Positionen, Farben und der Lieferadresse. */
(() => {
  // ► PayPal-Client-ID (Live) aus dem PayPal-Geschäftskonto eintragen – solange leer, läuft die Kasse als Bestellung per E-Mail.
  const PAYPAL_CLIENT_ID = '';
  const MAIL = 'yourwish3d@gmail.com';
  const VERSAND = 4.95;          // pauschal innerhalb Deutschlands
  const ABHOL_RABATT = 0.05;     // 5 % Rabatt bei Abholung in Lünen

  const FARBEN = [
    ['Schwarz', '#1d1d1f'], ['Weiß', '#f7f7f5', 1], ['Hellblau', '#6cb8e6', 1], ['Blau', '#1f5fbf'], ['Rot', '#d32f2f'],
    ['Orange', '#ff7a1a'], ['Gelb', '#f6c915', 1], ['Grün', '#2e9e4f'], ['Gold', '#c9a227'], ['Hautfarben', '#f1c7a5', 1]
  ];
  // Produkte: varianten [Name, Preis, {akzent: true, text: 'Beschriftung'}]; akzent = zweite Farbe (Schrift/Logo)
  const P = {
    kartenetui:   { name: 'Kartenetui für 20 Karten', bild: 'img/p-kartenetui-orange.jpg', farbe: 'Orange', akzentName: 'Logo-/Schriftfarbe',
                    varianten: [['Standard mit Logo', 9.90], ['Mit Name / Gravur', 14.90, { text: 'Name oder Gravur (max. 20 Zeichen)' }], ['Zweifarbig', 17.90, { akzent: true, text: 'Name (optional, max. 20 Zeichen)' }]] },
    popup:        { name: 'Pop-up-Kartenetui', bild: 'img/p-popup-etui.jpg', farbe: 'Schwarz', varianten: [['Pop-up-Kartenetui', 11.90]] },
    kartenhalter: { name: 'Kartenhalter zum Umhängen', bild: 'img/p-kartenhalter.jpg', farbe: 'Schwarz', varianten: [['Mit Logo', 7.90], ['Mit Name auf der Rückseite', 7.90, { text: 'Name (max. 20 Zeichen)' }]] },
    halskette:    { name: 'Regenbogen-Halskette', bild: 'img/p-halskette.jpg', festeFarbe: 'Silk-Regenbogen', varianten: [['60 cm', 9.90]] },
    headset:      { name: 'Headset-Halter unter dem Tisch', bild: 'img/p-headset.jpg', farbe: 'Schwarz', varianten: [['Headset-Halter', 14.90]] },
    muelleimer:   { name: 'Mini-Mülleimer mit Schwingklappe', bild: 'img/p-muelleimer.jpg', farbe: 'Rot', varianten: [['21 cm', 49.90]] },
    watchstaender:{ name: 'Smartwatch-Ladeständer', bild: 'img/p-watch-staender.jpg', farbe: 'Schwarz', akzentName: 'Logofarbe', akzentStandard: 'Rot',
                    varianten: [['Ladeständer', 17.90, { akzent: true, text: 'Uhrmodell (z. B. Galaxy Watch 6)' }]] },
    watchschatulle:{ name: 'Smartwatch-Ladeschatulle', bild: 'img/p-watch-schatulle.jpg', farbe: 'Schwarz', akzentName: 'Logofarbe', akzentStandard: 'Rot',
                    varianten: [['Ladeschatulle', 14.90, { akzent: true, text: 'Uhrmodell (z. B. Galaxy Watch 6)' }]] },
    monitor:      { name: 'Monitor-Ständer hochkant', bild: 'img/p-monitorstaender.jpg', farbe: 'Schwarz', varianten: [['Monitor-Ständer', 44.90, { text: 'Monitor-Modell (für die Passform)', pflicht: true }]] },
    bierkasten:   { name: 'Batterie-Bierkasten', bild: 'img/p-batterie-bierkasten.jpg', farbe: 'Blau', akzentName: 'Schriftfarbe', akzentStandard: 'Weiß',
                    varianten: [['AA (20 Stück)', 9.90, { akzent: true }], ['AAA (20 Stück)', 8.90, { akzent: true }], ['Set AA + AAA', 16.90, { akzent: true }]] }
  };
  const eur = v => v.toFixed(2).replace('.', ',') + ' €';
  const hex = n => (FARBEN.find(f => f[0] === n) || [, '#ccc'])[1];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Warenkorb (im Browser gemerkt) ----------
  let korb = [];
  try { korb = JSON.parse(localStorage.getItem('yw3d-korb') || '[]'); } catch { korb = []; }
  const merken = () => { try { localStorage.setItem('yw3d-korb', JSON.stringify(korb)); } catch {} zaehler(); };
  let lieferung = 'versand';

  // ---------- Grundgerüst ----------
  const bg = document.createElement('div'); bg.className = 'shop-bg';
  bg.innerHTML = '<div class="shop-fenster" role="dialog" aria-modal="true"><button class="shop-zu" aria-label="Schließen">×</button><div class="shop-inhalt"></div></div>';
  document.body.appendChild(bg);
  const inhalt = bg.querySelector('.shop-inhalt');
  const zu = () => { bg.classList.remove('auf'); document.body.style.overflow = ''; };
  const auf = () => { bg.classList.add('auf'); document.body.style.overflow = 'hidden'; bg.querySelector('.shop-fenster').scrollTop = 0; };
  bg.querySelector('.shop-zu').onclick = zu;
  bg.addEventListener('click', e => { if (e.target === bg) zu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') zu(); });

  const korbKnopf = document.createElement('button'); korbKnopf.className = 'korb-knopf';
  korbKnopf.innerHTML = '🛒 Warenkorb <b>0</b>'; korbKnopf.onclick = () => zeigeKorb();
  document.body.appendChild(korbKnopf);
  function zaehler() {
    const n = korb.reduce((s, p) => s + p.menge, 0);
    korbKnopf.querySelector('b').textContent = n; korbKnopf.classList.toggle('da', n > 0);
  }
  zaehler();

  // ---------- Bestellmenü je Produkt ----------
  function konfigurieren(id) {
    const p = P[id]; if (!p) return;
    const st = { v: 0, farbe: p.farbe || 'Schwarz', akzent: p.akzentStandard || 'Weiß', text: '', menge: 1 };
    const farbknoepfe = (wert, art) => FARBEN.map(([n, h, hell]) =>
      `<button type="button" data-art="${art}" data-farbe="${n}" title="${n}" style="background:${h}" ${hell ? 'data-hell' : ''} class="${n === wert ? 'an' : ''}"></button>`).join('');
    const zeichnen = () => {
      const [vn, preis, opt = {}] = p.varianten[st.v];
      inhalt.innerHTML = `<div class="konf">
        <div class="konf-bild"><img src="${p.bild}" alt="${esc(p.name)}">
          <div class="konf-farbpunkt">${p.festeFarbe ? esc(p.festeFarbe) : `<i style="background:${hex(st.farbe)}"></i>${esc(st.farbe)}${opt.akzent ? ` &nbsp;+&nbsp; <i style="background:${hex(st.akzent)}"></i>${esc(st.akzent)}` : ''}`}</div></div>
        <div class="konf-form">
          <h3>${esc(p.name)}</h3>
          <div class="konf-preis">${eur(preis * st.menge)}</div>
          ${p.varianten.length > 1 ? `<div class="konf-gruppe"><b>Ausführung</b><div class="varianten">${p.varianten.map((v, i) =>
            `<label><span><input type="radio" name="var" value="${i}" ${i === st.v ? 'checked' : ''}> ${esc(v[0])}</span><span>${eur(v[1])}</span></label>`).join('')}</div></div>` : ''}
          ${p.festeFarbe ? `<div class="konf-gruppe"><b>Farbe</b><div class="farbname">${esc(p.festeFarbe)}</div></div>` :
            `<div class="konf-gruppe"><b>Hauptfarbe</b><div class="farben">${farbknoepfe(st.farbe, 'farbe')}</div><div class="farbname">${esc(st.farbe)}</div></div>`}
          ${opt.akzent ? `<div class="konf-gruppe"><b>${esc(p.akzentName || 'Schriftfarbe')}</b><div class="farben">${farbknoepfe(st.akzent, 'akzent')}</div><div class="farbname">${esc(st.akzent)}</div></div>` : ''}
          ${opt.text ? `<div class="konf-gruppe"><b>${esc(opt.text)}${opt.pflicht ? '' : ' <small>(optional)</small>'}</b><input type="text" maxlength="40" value="${esc(st.text)}" id="konf-text"></div>` : ''}
          <div class="konf-gruppe"><b>Menge</b><div class="menge"><button type="button" data-m="-1">−</button><span>${st.menge}</span><button type="button" data-m="1">+</button></div></div>
          <div class="konf-los"><button class="knopf" id="konf-rein">In den Warenkorb</button><a href="#" id="konf-korb" style="font-weight:800;color:var(--orange-d)">${korb.length ? 'Zum Warenkorb ›' : ''}</a></div>
          <p class="konf-hinweis">Endpreis, gemäß § 19 UStG ohne Umsatzsteuer · zzgl. ${eur(VERSAND)} Versand oder kostenlos in Lünen abholen (dann 5 % Rabatt) · Lieferzeit ca. 14 Tage.</p>
        </div></div>`;
      inhalt.querySelectorAll('input[name=var]').forEach(r => r.onchange = () => { st.v = +r.value; zeichnen(); });
      inhalt.querySelectorAll('.farben button').forEach(b => b.onclick = () => { st[b.dataset.art] = b.dataset.farbe; zeichnen(); });
      inhalt.querySelectorAll('.menge button').forEach(b => b.onclick = () => { st.menge = Math.max(1, Math.min(20, st.menge + +b.dataset.m)); zeichnen(); });
      const t = inhalt.querySelector('#konf-text'); if (t) t.oninput = () => { st.text = t.value; };
      inhalt.querySelector('#konf-korb').onclick = e => { e.preventDefault(); zeigeKorb(); };
      inhalt.querySelector('#konf-rein').onclick = () => {
        if (opt.pflicht && !st.text.trim()) { t.focus(); t.style.borderColor = '#d32f2f'; return; }
        korb.push({ id, variante: vn, preis, farbe: p.festeFarbe || st.farbe, akzent: opt.akzent ? st.akzent : '', text: opt.text ? st.text.trim() : '', menge: st.menge });
        merken(); korbKnopf.classList.remove('huepf'); void korbKnopf.offsetWidth; korbKnopf.classList.add('huepf');
        zeigeKorb();
      };
    };
    zeichnen(); auf();
  }

  // ---------- Warenkorb + Kasse ----------
  const summen = () => {
    const waren = korb.reduce((s, p) => s + p.preis * p.menge, 0);
    const rabatt = lieferung === 'abholung' ? Math.round(waren * ABHOL_RABATT * 100) / 100 : 0;
    const versand = lieferung === 'versand' && korb.length ? VERSAND : 0;
    return { waren, rabatt, versand, gesamt: Math.round((waren - rabatt + versand) * 100) / 100 };
  };
  const details = p => [p.farbe && `Farbe: ${p.farbe}`, p.akzent && `${(P[p.id].akzentName || 'Schrift')}: ${p.akzent}`, p.text && `Text: „${p.text}“`].filter(Boolean).join(' · ');

  function zeigeKorb() {
    const s = summen();
    inhalt.innerHTML = `<div class="korb"><h3>🛒 Dein Warenkorb</h3>
      ${korb.length ? korb.map((p, i) => `<div class="korb-pos"><img src="${P[p.id].bild}" alt="">
          <div><b>${p.menge}× ${esc(P[p.id].name)}</b><small>${esc(p.variante)}</small><small>${esc(details(p))}</small><button class="weg" data-i="${i}">Entfernen</button></div>
          <b>${eur(p.preis * p.menge)}</b></div>`).join('') : '<p class="leer">Noch leer – such dir etwas Schönes aus!</p>'}
      ${korb.length ? `
      <div class="lieferart">
        <label><input type="radio" name="lief" value="versand" ${lieferung === 'versand' ? 'checked' : ''}> Versand innerhalb Deutschlands – ${eur(VERSAND)}</label>
        <label><input type="radio" name="lief" value="abholung" ${lieferung === 'abholung' ? 'checked' : ''}> Abholung in Lünen – kostenlos und 5 % Rabatt</label>
      </div>
      <div class="korb-summen">
        <div><span>Zwischensumme</span><span>${eur(s.waren)}</span></div>
        ${s.rabatt ? `<div><span>5 % Abholrabatt</span><span>− ${eur(s.rabatt)}</span></div>` : ''}
        <div><span>Versand</span><span>${s.versand ? eur(s.versand) : 'kostenlos'}</span></div>
        <div class="gesamt"><span>Gesamt</span><span>${eur(s.gesamt)}</span></div>
        <small style="color:#777">Endpreis – gemäß § 19 UStG wird keine Umsatzsteuer berechnet. Lieferzeit ca. 14 Tage.</small>
      </div>
      <label class="rechtlich"><input type="checkbox" id="agb-ok"> <span>Ich habe die <a href="agb.html" target="_blank">AGB</a> und die <a href="widerruf.html" target="_blank">Widerrufsbelehrung</a> gelesen. Mir ist bekannt, dass für Artikel mit Wunschfarbe oder Beschriftung, die eigens für mich angefertigt werden, kein Widerrufsrecht besteht.</span></label>
      ${PAYPAL_CLIENT_ID ? `<p style="font-weight:800;margin:8px 0 0">Zahlungspflichtig bestellen mit:</p><div id="paypal-knoepfe" class="gesperrt"></div>`
        : `<div class="zahl-info">Die Online-Zahlung (PayPal & Kreditkarte) wird gerade freigeschaltet. Bis dahin schick uns die Bestellung einfach per E-Mail – du bekommst sofort eine Bestätigung mit Zahlungslink.</div>
           <div class="konf-los"><button class="knopf" id="mail-bestellen" disabled style="opacity:.5">Bestellung per E-Mail senden</button></div>`}
      ` : ''}
      <div class="konf-los"><a href="#" id="weiter" style="font-weight:800;color:var(--orange-d)">‹ Weiter einkaufen</a></div></div>`;
    inhalt.querySelectorAll('.weg').forEach(b => b.onclick = () => { korb.splice(+b.dataset.i, 1); merken(); zeigeKorb(); });
    inhalt.querySelectorAll('input[name=lief]').forEach(r => r.onchange = () => { lieferung = r.value; zeigeKorb(); });
    inhalt.querySelector('#weiter').onclick = e => { e.preventDefault(); zu(); };
    const ok = inhalt.querySelector('#agb-ok');
    if (ok) ok.onchange = () => {
      const pk = inhalt.querySelector('#paypal-knoepfe'); if (pk) pk.classList.toggle('gesperrt', !ok.checked);
      const mb = inhalt.querySelector('#mail-bestellen'); if (mb) { mb.disabled = !ok.checked; mb.style.opacity = ok.checked ? 1 : .5; }
    };
    const mb = inhalt.querySelector('#mail-bestellen');
    if (mb) mb.onclick = () => {
      const s2 = summen();
      const zeilen = korb.map(p => `${p.menge}× ${P[p.id].name} – ${p.variante} – ${details(p)} – ${eur(p.preis * p.menge)}`);
      const body = `Hallo Your Wish 3D,\n\nich möchte bestellen:\n\n${zeilen.join('\n')}\n\nZwischensumme: ${eur(s2.waren)}\n${s2.rabatt ? `Abholrabatt 5 %: −${eur(s2.rabatt)}\n` : ''}Versand: ${s2.versand ? eur(s2.versand) : 'Abholung in Lünen'}\nGesamt: ${eur(s2.gesamt)}\n\n${lieferung === 'versand' ? 'Lieferadresse:\n\n' : ''}Name:\n\nViele Grüße`;
      location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Bestellung über yourwish3d.github.io')}&body=${encodeURIComponent(body)}`;
    };
    if (PAYPAL_CLIENT_ID && korb.length) paypalKnoepfe();
    auf();
  }

  // ---------- PayPal (PayPal-Konto, Kredit- und Debitkarte) ----------
  let sdk = null;
  const ladeSdk = () => sdk || (sdk = new Promise((ok, fehler) => {
    const s = document.createElement('script');
    s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(PAYPAL_CLIENT_ID)}&currency=EUR&intent=capture&components=buttons&enable-funding=card&locale=de_DE`;
    s.onload = ok; s.onerror = fehler; document.head.appendChild(s);
  }));
  async function paypalKnoepfe() {
    try { await ladeSdk(); } catch { inhalt.querySelector('#paypal-knoepfe').textContent = 'PayPal konnte nicht geladen werden – bitte später erneut versuchen.'; return; }
    const ziel = inhalt.querySelector('#paypal-knoepfe'); if (!ziel) return;
    const nr = 'YW3D-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    window.paypal.Buttons({
      style: { layout: 'vertical', color: 'gold', shape: 'pill', label: 'pay' },
      createOrder: (d, actions) => {
        const s = summen();
        return actions.order.create({
          intent: 'CAPTURE',
          application_context: { brand_name: 'Your Wish 3D', locale: 'de-DE', shipping_preference: lieferung === 'versand' ? 'GET_FROM_FILE' : 'NO_SHIPPING', user_action: 'PAY_NOW' },
          purchase_units: [{
            invoice_id: nr, custom_id: lieferung,
            description: lieferung === 'versand' ? 'Your Wish 3D – Versand' : 'Your Wish 3D – Abholung in Lünen (5 % Rabatt)',
            amount: { currency_code: 'EUR', value: s.gesamt.toFixed(2), breakdown: {
              item_total: { currency_code: 'EUR', value: s.waren.toFixed(2) },
              shipping: { currency_code: 'EUR', value: s.versand.toFixed(2) },
              discount: { currency_code: 'EUR', value: s.rabatt.toFixed(2) } } },
            items: korb.map(p => ({ name: `${P[p.id].name} – ${p.variante}`.slice(0, 127), description: details(p).slice(0, 127) || undefined,
              quantity: String(p.menge), unit_amount: { currency_code: 'EUR', value: p.preis.toFixed(2) }, category: 'PHYSICAL_GOODS' }))
          }]
        });
      },
      onApprove: (d, actions) => actions.order.capture().then(() => {
        korb = []; merken();
        inhalt.innerHTML = `<div class="danke"><img src="img/printy.png" alt=""><h3>Danke! Dein Wunsch ist unterwegs ✨</h3>
          <p>Bestellnummer <b>${nr}</b>. Die Zahlungsbestätigung kommt von PayPal per E-Mail, wir melden uns zusätzlich, sobald dein Teil gedruckt ist.</p>
          <p>${lieferung === 'abholung' ? 'Wir sagen dir Bescheid, wann du in Lünen abholen kannst.' : 'Lieferzeit ca. 14 Tage.'}</p></div>`;
      }),
      onError: () => { alert('Die Zahlung hat leider nicht geklappt. Bitte versuch es noch einmal oder schreib uns: ' + MAIL); }
    }).render(ziel);
  }

  // ---------- Knöpfe auf den Produktkarten ----------
  document.querySelectorAll('[data-shop]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); konfigurieren(a.dataset.shop); }));
})();
