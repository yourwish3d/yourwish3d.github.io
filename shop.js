/* Your Wish 3D – Bestellmenü (Ausführung, Hauptfarbe, Schrift-/Logofarbe, Wunschtext), Warenkorb und Kasse mit PayPal + Karte.
   Kein Server nötig: PayPal schickt Kimberley nach jeder Zahlung eine Mail mit allen Positionen, Farben und der Lieferadresse. */
(() => {
  // ► PayPal-Client-ID (Live) aus dem PayPal-Geschäftskonto eintragen – solange leer, läuft die Kasse als Bestellung per E-Mail.
  const PAYPAL_CLIENT_ID = 'BAA7ybQ9sTIi5CBHxiZuJK_Zi_u_O6sv8H8M_uhxwsr0KBm3NPqcV4q6tHX24LkPXrV0oED-JRQszA3Nek';
  const MAIL = 'yourwish3d@gmail.com';
  const VERSAND = 4.95;          // pauschal innerhalb Deutschlands
  const ABHOL_RABATT = 0.05;     // 5 % Rabatt bei Abholung in Lünen

  // Alle Bambu-Lab-PLA-Farben (offizielle Namen + Hex-Codes) – wir drucken auf Bestellung und kaufen die Rolle bei Bedarf nach.
  const GRUPPEN = [
    ['Basic', 'Basic · Standard', 'Jade White #FFFFFF|Beige #F7E6DE|Gold #E4BD68|Silver #A6A9AA|Gray #8E9089|Bronze #847D48|Brown #9D432C|Cocoa Brown #6F5034|Maroon Red #9D2235|Red #C12E1F|Magenta #EC008C|Pink #F55A74|Hot Pink #F5547C|Orange #FF6A13|Pumpkin Orange #FF9016|Sunflower Yellow #FEC600|Yellow #F4EE2A|Bright Green #BECF00|Bambu Green #00AE42|Mistletoe Green #3F8E43|Turquoise #00B1B7|Cyan #0086D6|Blue #0A2989|Cobalt Blue #0056B8|Purple #5E43B7|Indigo Purple #482960|Blue Gray #5B6579|Light Gray #D1D3D5|Dark Gray #545454|Black #000000'],
    ['Matte', 'Matt', 'Ivory White #FFFFFF|Bone White #CBC6B8|Desert Tan #E8DBB7|Latte Brown #D3B7A7|Caramel #AE835B|Terracotta #B15533|Lilac Purple #AE96D4|Sakura Pink #E8AFCF|Mandarin Orange #F99963|Lemon Yellow #F7D959|Plum #950051|Scarlet Red #DE4343|Dark Red #BB3D43|Dark Brown #7D6556|Dark Chocolate #4D3324|Dark Green #68724D|Grass Green #61C680|Apple Green #C2E189|Ice Blue #A3D8E1|Sky Blue #56B7E6|Marine Blue #0078BF|Dark Blue #042F56|Ash Gray #9B9EA0|Nardo Gray #757575|Charcoal #1B1B1B'],
    ['Silk+', 'Silk · Seidenglanz', 'Gold #F4A925|Silver #C8C8C8|Titan Gray #5F6367|Blue #008BDA|Purple #8671CB|Candy Red #D02727|Candy Green #018814|Rose Gold #BA9594|Baby Blue #A8C6EE|Pink #F7ADA6|Mint #96DCB9|Champagne #F3CFB2|White #FFFFFF'],
    ['Effekt', 'Glitzer, Marmor & Galaxy', 'Classic Gold Sparkle #CEA629|Slate Gray Sparkle #8E9089|Crimson Red Sparkle #792B36|Royal Purple Sparkle #483D8B|Alpine Green Sparkle #3F5443|Onyx Black Sparkle #2D2B28|White Marble #F7F3F0|Red Granite #AD4E38|Galaxy Brown #684A43|Galaxy Green #3B665E|Galaxy Nebulae #424379|Galaxy Purple #594177'],
    ['Wood', 'Holz', 'Black Walnut #4F3F24|Rosewood #4C241C|Clay Brown #995F11|Classic Birch #918669|White Oak #D6CCA3|Ochre Yellow #C98935']
  ].map(([id, titel, liste]) => ({ id, titel, farben: liste.split('|').map(s => { const i = s.lastIndexOf(' #'); return [s.slice(0, i), s.slice(i + 1)]; }) }));
  const FARBE = {};   // "Basic: Orange" -> {hex, gruppe}
  GRUPPEN.forEach(g => g.farben.forEach(([n, h]) => { FARBE[`${g.id}: ${n}`] = { hex: h, gruppe: g.id, name: n }; }));
  const hell = h => { const v = parseInt(h.slice(1), 16); return (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) > 170; };
  // Produkte: varianten [Name, Preis, {akzent: true, text: 'Beschriftung'}]; akzent = zweite Farbe (Schrift/Logo)
  const P = {
    sternzeichen: { name: 'Sternzeichen-Leuchtbild', bild: 'img/p-sternzeichen.jpg', fk: 'img/fk-lithophanie.png', farbe: 'Basic: Red', farbName: 'Sockelfarbe',
                    listeName: 'Motiv', listeStart: 8, liste: [['Widder – Motiv A', 'img/sz/widder-A.jpg'], ['Widder – Motiv B', 'img/sz/widder-B.jpg'], ['Stier – Motiv A', 'img/sz/stier-A.jpg'], ['Stier – Motiv B', 'img/sz/stier-B.jpg'], ['Zwillinge – Motiv A', 'img/sz/zwillinge-A.jpg'], ['Zwillinge – Motiv B', 'img/sz/zwillinge-B.jpg'], ['Krebs – Motiv A', 'img/sz/krebs-A.jpg'], ['Krebs – Motiv B', 'img/sz/krebs-B.jpg'], ['Löwe – Motiv A', 'img/sz/loewe-A.jpg'], ['Löwe – Motiv B', 'img/sz/loewe-B.jpg'], ['Jungfrau – Motiv A', 'img/sz/jungfrau-A.jpg'], ['Jungfrau – Motiv B', 'img/sz/jungfrau-B.jpg'], ['Waage – Motiv A', 'img/sz/waage-A.jpg'], ['Waage – Motiv B', 'img/sz/waage-B.jpg'], ['Skorpion – Motiv A', 'img/sz/skorpion-A.jpg'], ['Skorpion – Motiv B', 'img/sz/skorpion-B.jpg'], ['Schütze – Motiv A', 'img/sz/schuetze-A.jpg'], ['Schütze – Motiv B', 'img/sz/schuetze-B.jpg'], ['Steinbock – Motiv A', 'img/sz/steinbock-A.jpg'], ['Steinbock – Motiv B', 'img/sz/steinbock-B.jpg'], ['Wassermann – Motiv A', 'img/sz/wassermann-A.jpg'], ['Wassermann – Motiv B', 'img/sz/wassermann-B.jpg'], ['Fische – Motiv A', 'img/sz/fische-A.jpg'], ['Fische – Motiv B', 'img/sz/fische-B.jpg'], ['— oder —'], ['Eigenes Foto / eigenes Motiv', 'img/sz/eigen-familie.jpg', 'Dein Foto schickst du uns nach der Bestellung per E-Mail an yourwish3d@gmail.com – wir bereiten es für die Lithophanie auf.']],
                    groessen: [['S · Bild 10×15 cm', 0, 0], ['M · Bild 13×19 cm', 10, 5], ['L · Bild 15×22 cm (größtes Format)', 25, 10]],
                    varianten: [['Leuchtkasten mit Sockel', 39.90], ['Leuchtkasten mit Sockel + Gravur im Sockel', 44.90, { text: 'Gravur für den Sockel (z. B. Name oder Datum, max. 20 Zeichen)', pflicht: true }], ['Nur das Lithophanie-Bild', 14.90, { nurBild: true }]] },
    drachenei:    { name: 'Drachenei – Babydrache', bild: 'img/p-drachenei.jpg', fk: 'img/fk-drachenei.png', farbe: 'Basic: Orange', akzentName: 'Flügelfarbe', akzentStandard: 'Basic: Turquoise',
                    varianten: [['Mehrfarbig (Ei weiß, Augen schwarz)', 19.90, { akzent: true }], ['Einfarbig / zum Selbstbemalen', 12.90]] },
    anhaenger:    { name: 'Christbaumanhänger mit Namen', bild: 'img/p-weihnachtsanhaenger.jpg', fk: 'img/fk-weihnachtsanhaenger.png', farbe: 'Basic: Red', akzentName: 'Name & Verzierung', akzentStandard: 'Basic: Jade White',
                    varianten: [['1 Anhänger', 6.90, { akzent: true, text: 'Name (max. 12 Zeichen)', pflicht: true }], ['3er-Set mit 3 Namen', 17.90, { akzent: true, text: '3 Namen, mit Komma getrennt', pflicht: true }]] },
    lichthaus:    { name: 'Winter-Lichthaus', bild: 'img/p-lichthaus.jpg', fk: 'img/fk-lichthaus.png', farbe: 'Basic: Red', akzentName: 'Dach (Schnee)', akzentStandard: 'Basic: Jade White', varianten: [['Lichthaus (ohne Teelicht)', 24.90, { akzent: true }]] },
    flocken:      { name: 'Schneeflocken-Set', bild: 'img/p-schneeflocken.jpg', fk: 'img/fk-schneeflocken.png', farbe: 'Basic: Jade White', varianten: [['6 Schneeflocken', 12.90]] },
    klickslider:  { name: 'Klick-Slider Fidget', bild: 'img/p-klick-slider.jpg', fk: 'img/fk-klick-slider.png', farbe: 'Basic: Cyan', varianten: [['Klick-Slider', 7.90]] },
    kartenetui:   { name: 'Kartenetui für 20 Karten', bild: 'img/p-kartenetui-orange.jpg', fk: 'img/fk-kartenetui.png', farbe: 'Basic: Orange', akzentName: 'Logo-/Schriftfarbe',
                    varianten: [['Standard mit Logo', 9.90], ['Mit Name / Gravur', 14.90, { text: 'Name oder Gravur (max. 20 Zeichen)' }], ['Zweifarbig', 17.90, { akzent: true, text: 'Name (optional, max. 20 Zeichen)' }]] },
    popup:        { name: 'Pop-up-Kartenetui', bild: 'img/p-popup-etui.jpg', fk: 'img/fk-popup.png', farbe: 'Basic: Black', varianten: [['Pop-up-Kartenetui', 11.90]] },
    kartenhalter: { name: 'Kartenhalter zum Umhängen', bild: 'img/p-kartenhalter.jpg', fk: 'img/fk-kartenhalter.png', farbe: 'Basic: Black', varianten: [['Mit Logo', 7.90], ['Mit Name auf der Rückseite', 7.90, { text: 'Name (max. 20 Zeichen)' }]] },
    halskette:    { name: 'Regenbogen-Halskette', bild: 'img/p-halskette.jpg', festeFarbe: 'Silk-Regenbogen', varianten: [['60 cm', 9.90]] },
    headset:      { name: 'Headset-Halter unter dem Tisch', bild: 'img/p-headset.jpg', fk: 'img/fk-headset.png', farbe: 'Basic: Black', varianten: [['Headset-Halter', 14.90]] },
    muelleimer:   { name: 'Mini-Mülleimer mit Schwingklappe', bild: 'img/p-muelleimer.jpg', fk: 'img/fk-muelleimer.png', farbe: 'Basic: Red', varianten: [['21 cm', 49.90]] },
    watchstaender:{ name: 'Smartwatch-Ladeständer', bild: 'img/p-watch-staender.jpg', fk: 'img/fk-watchstaender.png', farbe: 'Basic: Black', akzentName: 'Logofarbe', akzentStandard: 'Basic: Red',
                    varianten: [['Ladeständer', 17.90, { akzent: true, text: 'Uhrmodell (z. B. Galaxy Watch 6)' }]] },
    watchschatulle:{ name: 'Smartwatch-Ladeschatulle', bild: 'img/p-watch-schatulle.jpg', fk: 'img/fk-watchschatulle.png', farbe: 'Basic: Black', akzentName: 'Logofarbe', akzentStandard: 'Basic: Red',
                    varianten: [['Ladeschatulle', 14.90, { akzent: true, text: 'Uhrmodell (z. B. Galaxy Watch 6)' }]] },
    monitor:      { name: 'Monitor-Ständer hochkant', bild: 'img/p-monitorstaender.jpg', fk: 'img/fk-monitor.png', farbe: 'Basic: Black', varianten: [['Monitor-Ständer', 44.90, { text: 'Monitor-Modell (für die Passform)', pflicht: true }]] },
    regaltraeger: { name: 'Regalbodenträger (5-mm-Stift)', bild: 'img/p-regalbodentraeger.jpg', fk: 'img/fk-regalbodentraeger.png', farbe: 'Basic: Jade White', varianten: [['4er-Set', 5.90], ['8er-Set', 9.90, { bild: 'img/p-regalbodentraeger-8.jpg', fk: 'img/fk-regalbodentraeger-8.png' }]] },
    drehstation:  { name: 'Drehstation mit Haube', bild: 'img/p-drehstation.jpg', fk: 'img/fk-drehstation.png', farbe: 'Basic: Black', farbName: 'Farbe Schale & Haube', akzentName: 'V-Schiene & Logo', akzentStandard: 'Basic: Red',
                    varianten: [['Drehstation', 34.90, { akzent: true }]] },
    drehmini:     { name: 'Drehstation Mini', bild: 'img/p-drehstation-mini.jpg', fk: 'img/fk-drehstation-mini.png', farbe: 'Basic: Black', farbName: 'Farbe Sockel & Deckel', akzentName: 'V-Schiene & Logo', akzentStandard: 'Basic: Red',
                    varianten: [['Drehstation Mini', 19.90, { akzent: true }]] },
    lithophanie:  { name: 'Foto-Lithophanie 10×15 im Leuchtkasten', bild: 'img/p-lithophanie.jpg', fk: 'img/fk-lithophanie.png', farbe: 'Basic: Red', farbName: 'Sockelfarbe',
                    varianten: [['Lithophanie mit Leuchtkasten & Sockel', 39.90, { text: 'Spruch für den Sockel (max. 20 Zeichen)' }], ['Nur Lithophanie-Bild 10×15', 14.90]] },
    bierkasten:   { name: 'Batterie-Bierkasten', bild: 'img/p-batterie-bierkasten.jpg', fk: 'img/fk-batterie-bierkasten.png', farbe: 'Matte: Marine Blue', akzentName: 'Schriftfarbe', akzentStandard: 'Basic: Jade White',
                    varianten: [['AA (20 Stück)', 9.90, { akzent: true }], ['AAA (20 Stück)', 8.90, { akzent: true, bild: 'img/p-batterie-bierkasten-aaa.jpg', fk: 'img/fk-batterie-bierkasten-aaa.png' }], ['Set AA + AAA', 16.90, { akzent: true, bild: 'img/p-batterie-bierkasten-set.jpg', fk: 'img/fk-batterie-bierkasten-set.png' }],
                               ['AA klein (12 Stück)', 7.90, { akzent: true, bild: 'img/p-batterie-bierkasten-aa12.jpg', fk: 'img/fk-batterie-bierkasten-aa12.png' }], ['AAA klein (12 Stück)', 6.90, { akzent: true, bild: 'img/p-batterie-bierkasten-aaa12.jpg', fk: 'img/fk-batterie-bierkasten-aaa12.png' }]] },
    munitionskiste: { name: 'Munitionskiste', bild: 'img/p-munitionskiste.jpg', fk: 'img/fk-munitionskiste.png', farbe: 'Matte: Dark Green', farbName: 'Farbe',
                    groessen: [['Mini · ca. 8 × 4 × 6 cm', 9.90, 9.90, { bild: 'img/p-munitionskiste-mini.jpg', fk: 'img/fk-munitionskiste-mini.png' }], ['S · ca. 11 × 6 × 8 cm', 14.90, 14.90, { bild: 'img/p-munitionskiste-s.jpg', fk: 'img/fk-munitionskiste-s.png' }],
                               ['M · ca. 16 × 8 × 11 cm', 24.90, 24.90, { bild: 'img/p-munitionskiste-m.jpg', fk: 'img/fk-munitionskiste-m.png' }], ['L · ca. 22 × 10 × 14 cm', 39.90, 39.90, { bild: 'img/p-munitionskiste-l.jpg', fk: 'img/fk-munitionskiste-l.png' }]],
                    varianten: [['Aufdruck „CAL. 3D“', 0], ['Mit Wunschtext', 3.00, { text: 'Wunschtext statt „CAL. 3D“ (max. 14 Zeichen)', pflicht: true }]] },
    waffenkiste:  { name: 'Waffenkiste im Holzlook', bild: 'img/p-waffenkiste.jpg', fk: 'img/fk-waffenkiste.png', farbe: 'Wood: Clay Brown', farbName: 'Holzton',
                    groessen: [['S · ca. 13 × 7 × 6 cm', 19.90, 19.90, { bild: 'img/p-waffenkiste-s.jpg', fk: 'img/fk-waffenkiste-s.png' }], ['M · ca. 19 × 9 × 7 cm', 34.90, 34.90, { bild: 'img/p-waffenkiste-m.jpg', fk: 'img/fk-waffenkiste-m.png' }],
                               ['L · ca. 24 × 10 × 8 cm', 49.90, 49.90, { bild: 'img/p-waffenkiste-l.jpg', fk: 'img/fk-waffenkiste-l.png' }]],
                    varianten: [['Aufdruck „SPECIAL CARGO“', 0], ['Mit Wunschtext', 3.00, { text: 'Wunschtext statt „SPECIAL CARGO“ (max. 16 Zeichen)', pflicht: true }]] },
    namensperlen: { name: 'Namenskette mit Riesen-Buchstabenperlen', bild: 'img/p-namensperlen.jpg', vorschau: 'perlen', info: 'Ohne Band: Die Kette kommt ohne Schnur. Ein handelsüblicher Schnürsenkel passt durch die Löcher (Ø 6,5 mm bei 5 cm, 8 mm bei 10 cm, 10 mm bei 15 cm).', farbe: 'Basic: Jade White', farbName: 'Perlenfarbe',
                    akzentName: 'Buchstabenfarbe', akzentStandard: 'Basic: Black', drittName: 'Endstücke & Zwischenperlen', drittStandard: 'Basic: Purple',
                    listeName: 'Endstücke', liste: [['Herzen'], ['Sterne'], ['Blumen'], ['Kronen'], ['Wolken'], ['Kleeblätter']],
                    varianten: [['5 cm Perlen', 6.00, { akzent: true, dritt: true, text: 'Name (max. 12 Buchstaben)', pflicht: true, proZeichen: 3.50, maxZeichen: 12, d: 5 }],
                                ['10 cm Perlen', 14.90, { akzent: true, dritt: true, text: 'Name (max. 10 Buchstaben)', pflicht: true, proZeichen: 8.90, maxZeichen: 10, d: 10 }],
                                ['15 cm Perlen', 29.90, { akzent: true, dritt: true, text: 'Name (max. 8 Buchstaben)', pflicht: true, proZeichen: 19.90, maxZeichen: 8, d: 15 }]] },
    kistenstaender: { name: 'Kistenständer für Batterie-Bierkästen', bild: 'img/p-kistenstaender.jpg', fk: 'img/fk-kistenstaender.png', farbe: 'Basic: Black', farbName: 'Ständerfarbe', akzentName: 'Kastenfarbe', akzentStandard: 'Matte: Marine Blue',
                    varianten: [['Set groß: Ständer + 4 AA-Kästen (20er)', 54.90, { akzent: true }], ['Set Mini: Ständer + 4 AAA-Kästen (12er)', 37.90, { akzent: true, bild: 'img/p-kistenstaender-mini.jpg', fk: 'img/fk-kistenstaender-mini.png' }],
                                ['Ständer groß (ohne Kästen)', 24.90, { bild: 'img/p-kistenstaender-leer.jpg', fk: 'img/fk-kistenstaender-leer.png' }], ['Ständer Mini (ohne Kästen)', 16.90, { bild: 'img/p-kistenstaender-mini-leer.jpg', fk: 'img/fk-kistenstaender-mini-leer.png' }]] },
    bierkiste:    { name: 'Bierkiste für eine Flasche', bild: 'img/p-bierkiste-1-flasche.jpg', fk: 'img/fk-bierkiste-1-flasche.png', farbe: 'Matte: Sky Blue', farbName: 'Kistenfarbe',
                    varianten: [['Bierkiste (ohne Flasche)', 29.90], ['Mit Name statt „PROST!“', 34.90, { text: 'Name für den Griffrand (max. 12 Zeichen)', pflicht: true }]] }
  };
  const eur = v => v.toFixed(2).replace('.', ',') + ' €';
  const hex = n => (FARBE[n] || { hex: '#ccc' }).hex;
  // Einzelanfertigung (kein Widerrufsrecht, § 312g Abs. 2 Nr. 1 BGB): nur bei Name/Gravur/Spruch oder eigenem Foto/Motiv – reine Farb-/Varianten-Auswahl bleibt widerrufbar
  const istEinzel = (opt, text, motiv) => !!((text && /name|gravur|spruch|wunschtext/i.test((opt || {}).text || '')) || /eigenes foto|eigenes motiv/i.test(motiv || ''));
  const einzelVon = p => p.einzel ?? istEinzel((P[p.id].varianten[p.v ?? 0] || [])[2], p.text, p.motiv);
  const WR_TEXT = 'Einzelanfertigung nach deinen Vorgaben – kein Widerrufsrecht';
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

  // ---------- Live-Vorschau: Produktbild in der gewählten Farbe einfärben ----------
  // fk-*.png: Rot = Schattierung (128 = Grundton), Grün = Bereich (0 bleibt, 128 Hauptfarbe, 255 Schrift-/Logofarbe)
  const bilder = {};
  const ladeBild = src => bilder[src] || (bilder[src] = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }));
  const rgbVon = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  let faerbLauf = 0;
  async function faerben(cv, bild, fk, haupt, akzent) {
    if (!cv) return; const lauf = ++faerbLauf;
    const [b, k] = await Promise.all([ladeBild(bild), fk ? ladeBild(fk) : null]);
    if (lauf !== faerbLauf || !b) return;
    const W = cv.width, H = cv.height, c = cv.getContext('2d', { willReadFrequently: true });
    c.drawImage(b, 0, 0, W, H);
    if (!k || !haupt) return;
    let out; try { out = c.getImageData(0, 0, W, H); } catch { return; }
    const t = document.createElement('canvas'); t.width = W; t.height = H; const tc = t.getContext('2d', { willReadFrequently: true });
    tc.drawImage(k, 0, 0, W, H); const m = tc.getImageData(0, 0, W, H).data, d = out.data;
    const H1 = rgbVon(haupt), A1 = akzent ? rgbVon(akzent) : H1.map(v => v * 0.68);   // ohne Zweitfarbe: Logo als dunklere Prägung
    for (let i = 0; i < d.length; i += 4) {
      const reg = m[i + 1]; if (reg < 64) continue;
      const col = reg > 191 ? A1 : H1, s = m[i] / 128, dunkel = Math.min(s, 1), hell = Math.max(0, Math.min(1, s - 1)) * 0.7;
      for (let ch = 0; ch < 3; ch++) d[i + ch] = Math.max(Math.min(255, col[ch] * dunkel + (255 - col[ch]) * hell), s * 26);
    }
    c.putImageData(out, 0, 0);
  }

  // ---------- Live-Vorschau Namenskette (gezeichnet statt Foto) ----------
  const zeichenVon = t => [...String(t).toUpperCase()].filter(c => /[A-Z0-9ÄÖÜ&♥ ]/.test(c));
  const buchstaben = t => zeichenVon(t).filter(c => c !== ' ').length;
  function perlenVorschau(cv, st, opt) {
    if (!cv) return; const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff6ee'); g.addColorStop(1, '#f1ecfb'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const name = zeichenVon(st.text.trim() || 'NAME'), n = name.length;
    const P1 = hex(st.farbe), A1 = hex(st.akzent), D1 = hex(st.dritt);
    // Kette: Herz · (Zwischenperle · Buchstabe)* · Zwischenperle · Herz  – in Einheiten des Perlendurchmessers
    const teile = [['herz', 0.95]]; name.forEach(ch => { teile.push(['zw', 0.32]); teile.push(ch === ' ' ? ['leer', 0.45] : ['perle', 1, ch]); }); teile.push(['zw', 0.32]); teile.push(['herz', 0.95]);
    const summe = teile.reduce((s, t) => s + t[1], 0);
    const zeilen = summe > 11.5 ? 3 : summe > 5.5 ? 2 : 1;   // Kette in Bögen untereinander, damit die Perlen groß bleiben
    // Umbruch jeweils an der Zwischenperle, die am nächsten an 1/zeilen, 2/zeilen … der Länge liegt
    const pos = []; let lauf = 0; teile.forEach((t, i) => { if (t[0] === 'zw') pos.push([i, lauf + t[1] / 2]); lauf += t[1]; });
    const schnitte = []; for (let k = 1; k < zeilen; k++) { const z = summe * k / zeilen; const best = pos.filter(p => !schnitte.includes(p[0])).sort((a, b) => Math.abs(a[1] - z) - Math.abs(b[1] - z))[0]; if (best) schnitte.push(best[0]); }
    schnitte.sort((a, b) => a - b); const proZeile = []; let von = 0;
    schnitte.forEach(sx => { proZeile.push(teile.slice(von, sx + 1)); von = sx + 1; }); proZeile.push(teile.slice(von));
    const maxL = Math.max(...proZeile.map(z => z.reduce((s, t) => s + t[1], 0)));
    const d = Math.min((W - 70) / maxL, (H - 120) / (zeilen * 1.35), 200);
    const schatten = (x, y, r) => { c.save(); c.fillStyle = 'rgba(70,40,90,.16)'; c.beginPath(); c.ellipse(x + r * 0.12, y + r * 1.02, r * 0.9, r * 0.18, 0, 0, 7); c.fill(); c.restore(); };
    const kugel = (x, y, r, farbe) => {   // flache Scheibe von vorn: Rand dunkler, sanfter Glanz oben links
      c.fillStyle = farbe; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = r * 0.09; c.beginPath(); c.arc(x, y, r * 0.955, 0, 7); c.stroke();
      const rg = c.createRadialGradient(x - r * .45, y - r * .5, r * .05, x - r * .2, y - r * .25, r * 1.1); rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(.5, 'rgba(255,255,255,0)'); rg.addColorStop(1, 'rgba(0,0,0,.10)');
      c.fillStyle = rg; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const formPfad = (form) => {   // Endstück-Form in einem Feld von ca. −50…50
      const pf = new Path2D();
      if (form === 'Sterne') { for (let k = 0; k < 12; k++) { const r = k % 2 ? 52 : 27, a = -Math.PI / 2 + k * Math.PI / 6; k ? pf.lineTo(r * Math.cos(a), r * Math.sin(a)) : pf.moveTo(r * Math.cos(a), r * Math.sin(a)); } pf.closePath(); }
      else if (form === 'Blumen') { for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; pf.moveTo(30 * Math.cos(a) + 20, 30 * Math.sin(a)); pf.arc(30 * Math.cos(a), 30 * Math.sin(a), 20, 0, 7); } pf.moveTo(22, 0); pf.arc(0, 0, 22, 0, 7); }
      else if (form === 'Kronen') { pf.moveTo(-46, 34); pf.lineTo(-50, -26); pf.lineTo(-26, 2); pf.lineTo(-15, -18); pf.lineTo(15, -18); pf.lineTo(26, 2); pf.lineTo(50, -26); pf.lineTo(46, 34); pf.closePath(); pf.moveTo(16, -30); pf.arc(0, -30, 16, 0, 7); }
      else if (form === 'Wolken') { [[-26, 8, 22], [0, -8, 30], [28, 6, 22], [-8, 16, 22], [14, 16, 22]].forEach(([x, y, r]) => { pf.moveTo(x + r, y); pf.arc(x, y, r, 0, 7); }); }
      else if (form === 'Kleeblätter') { [[0, -24], [24, 0], [0, 24], [-24, 0], [0, 0]].forEach(([x, y]) => { pf.moveTo(x + 22, y); pf.arc(x, y, 22, 0, 7); }); }
      else { pf.moveTo(0, 38); pf.bezierCurveTo(-60, 0, -48, -46, -14, -42); pf.bezierCurveTo(-4, -41, 0, -32, 0, -26); pf.bezierCurveTo(0, -32, 4, -41, 14, -42); pf.bezierCurveTo(48, -46, 60, 0, 0, 38); pf.closePath(); }
      return pf; };
    const herz = (x, y, s, farbe, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s / 100, s / 100); const pf = formPfad(st.form);
      c.fillStyle = farbe; c.fill(pf, 'nonzero'); const rg = c.createRadialGradient(-20, -25, 4, 0, 0, 60); rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = rg; c.fill(pf, 'nonzero'); c.restore(); };
    proZeile.forEach((z, zi) => {
      const L = z.reduce((s, t) => s + t[1], 0) * d; let x = (W - L) / 2;
      const y0 = (H - 60) * (zi + 0.5) / zeilen + 10, bogen = d * 0.12;
      const yAt = xx => y0 + bogen * (1 - Math.pow((xx - W / 2) / (L / 2 + 1), 2)) - bogen * 0.5;
      c.strokeStyle = 'rgba(60,50,70,.55)'; c.lineWidth = Math.max(2, d * 0.03); c.beginPath();
      for (let xx = x; xx <= x + L; xx += 4) xx === x ? c.moveTo(xx, yAt(xx)) : c.lineTo(xx, yAt(xx)); c.stroke();
      z.forEach(([art, b, ch], i) => {
        const w = b * d, cx = x + w / 2, cy = yAt(cx);
        if (art === 'perle') { schatten(cx, cy, w / 2); kugel(cx, cy, w / 2 * 0.97, P1);
          c.fillStyle = A1; c.font = `900 ${Math.round(w * 0.56)}px "Nunito","Arial Black",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, cx, cy + w * 0.03); }
        else if (art === 'zw') { c.fillStyle = D1; const ww = w * 0.8, hh = d * 0.3; c.beginPath(); c.roundRect(cx - ww / 2, cy - hh / 2, ww, hh, ww * 0.35); c.fill();
          c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(cx - ww / 2 + 2, cy - hh / 2 + 2, ww - 4, hh * 0.25); }
        else if (art === 'herz') { schatten(cx, cy, w / 2.2); herz(cx, cy, w * 1.05, D1, st.form === 'Herzen' ? (i === 0 ? -1 : 1) * 0.35 : 0); }
        x += w;
      });
    });
    const lang = Math.round(summe * (opt.d || 5) + 10);
    c.fillStyle = 'rgba(31,35,64,.72)'; c.font = '700 22px "Nunito",sans-serif'; c.textAlign = 'center';
    c.fillText(`Perlen Ø ${opt.d || 5} cm · Kette ca. ${lang} cm lang`, W / 2, H - 34);
  }

  // ---------- Bestellmenü je Produkt ----------
  function konfigurieren(id) {
    const p = P[id]; if (!p) return;
    const st = { v: 0, farbe: p.farbe || 'Basic: Black', akzent: p.akzentStandard || 'Basic: Jade White', dritt: p.drittStandard || 'Basic: Purple', text: '', menge: 1, tab: {}, g: 0, wahl: p.liste ? (p.listeStart || 0) : -1 };
    if (p.liste && window.__ywStartMotiv != null) { st.wahl = window.__ywStartMotiv; window.__ywStartMotiv = null; }
    const farbknoepfe = (wert, art) => {
      const aktiv = st.tab[art] || (FARBE[wert] || {}).gruppe || 'Basic';
      return `<div class="farbreiter">${GRUPPEN.map(g => `<button type="button" data-tab="${g.id}" data-art="${art}" class="${g.id === aktiv ? 'an' : ''}">${esc(g.titel)}</button>`).join('')}</div>
        <div class="farben">${GRUPPEN.find(g => g.id === aktiv).farben.map(([n, h]) => { const k = `${aktiv}: ${n}`;
          return `<button type="button" data-art="${art}" data-farbe="${esc(k)}" title="${esc(n)}" style="background:${h}" ${hell(h) ? 'data-hell' : ''} class="${k === wert ? 'an' : ''}${aktiv === 'Effekt' ? ' effekt' : ''}"></button>`; }).join('')}</div>`;
    };
    const zeichnen = () => {
      const [vn0, preis0, opt = {}] = p.varianten[st.v];
      const gr = p.groessen ? p.groessen[st.g] : null;
      const preisVon = () => Math.round((preis0 + (gr ? (opt.nurBild ? gr[2] : gr[1]) : 0) + (opt.proZeichen ? opt.proZeichen * buchstaben(st.text) : 0)) * 100) / 100;
      let preis = preisVon();
      const vn = gr ? `${vn0} · ${gr[0]}` : vn0;
      const motiv = p.liste ? p.liste[st.wahl] : null;
      const gb = (gr && gr[3]) || {};   // Größe mit eigenem Bild
      const bildJetzt = (motiv && motiv[1]) || gb.bild || opt.bild || p.bild;
      inhalt.innerHTML = `<div class="konf">
        <div class="konf-bild"><canvas id="konf-canvas" width="700" height="700" aria-label="${esc(p.name)} in deiner Farbe"></canvas>
          <div class="konf-farbpunkt">${p.festeFarbe ? esc(p.festeFarbe) : `<i style="background:${hex(st.farbe)}"></i>${esc(st.farbe)}${opt.akzent ? ` &nbsp;+&nbsp; <i style="background:${hex(st.akzent)}"></i>${esc(st.akzent)}` : ''}${opt.dritt ? ` &nbsp;+&nbsp; <i style="background:${hex(st.dritt)}"></i>${esc(st.dritt)}` : ''}`}</div></div>
        <div class="konf-form">
          <h3>${esc(p.name)}</h3>
          <div class="konf-preis" id="konf-preis">${eur(preis * st.menge)}${opt.proZeichen && !buchstaben(st.text) ? ` <small style="font-size:15px;font-weight:700">+ ${eur(opt.proZeichen)} je Buchstabe</small>` : ''}</div>
          ${p.groessen ? `<div class="konf-gruppe"><b>Größe</b><div class="varianten">${p.groessen.map((g, i) =>
            `<label><span><input type="radio" name="gr" value="${i}" ${i === st.g ? 'checked' : ''}> ${esc(g[0])}</span><span>${(opt.nurBild ? g[2] : g[1]) ? (p.varianten[0][1] ? '+ ' : '') + eur(opt.nurBild ? g[2] : g[1]) : ''}</span></label>`).join('')}</div></div>` : ''}
          ${p.varianten.length > 1 ? `<div class="konf-gruppe"><b>Ausführung</b><div class="varianten">${p.varianten.map((v, i) =>
            `<label><span><input type="radio" name="var" value="${i}" ${i === st.v ? 'checked' : ''}> ${esc(v[0])}</span><span>${(v[2] || {}).proZeichen ? `${eur(v[1])} + ${eur(v[2].proZeichen)}/Buchst.` : eur(v[1] + (gr ? ((v[2] || {}).nurBild ? gr[2] : gr[1]) : 0))}</span></label>`).join('')}</div></div>` : ''}
          ${p.liste ? `<div class="konf-gruppe"><b>${esc(p.listeName || 'Motiv')}</b><select id="konf-wahl" class="konf-wahl">${p.liste.map((m, i) => m[0].startsWith('—') ? `<option disabled>${esc(m[0])}</option>` : `<option value="${i}" ${i === st.wahl ? 'selected' : ''}>${esc(m[0])}</option>`).join('')}</select>${motiv && motiv[2] ? `<small class="konf-notiz">${esc(motiv[2])}</small>` : ''}</div>` : ''}
          ${p.festeFarbe ? `<div class="konf-gruppe"><b>Farbe</b><div class="farbname">${esc(p.festeFarbe)}</div></div>` :
            `<div class="konf-gruppe"><b>${esc(p.farbName || 'Hauptfarbe')}</b>${farbknoepfe(st.farbe, 'farbe')}<div class="farbname">${esc(st.farbe)}</div></div>`}
          ${opt.akzent ? `<div class="konf-gruppe"><b>${esc(p.akzentName || 'Schriftfarbe')}</b>${farbknoepfe(st.akzent, 'akzent')}<div class="farbname">${esc(st.akzent)}</div></div>` : ''}
          ${opt.dritt ? `<div class="konf-gruppe"><b>${esc(p.drittName || 'Drittfarbe')}</b>${farbknoepfe(st.dritt, 'dritt')}<div class="farbname">${esc(st.dritt)}</div></div>` : ''}
          ${opt.text ? `<div class="konf-gruppe"><b>${esc(opt.text)}${opt.pflicht ? '' : ' <small>(optional)</small>'}</b><input type="text" maxlength="${opt.maxZeichen ? opt.maxZeichen + 4 : 40}" value="${esc(st.text)}" id="konf-text" ${opt.proZeichen ? 'style="text-transform:uppercase;letter-spacing:.12em;font-weight:800" autocomplete="off"' : ''}>${opt.proZeichen ? '<small class="konf-notiz">Buchstaben A–Z, Ä Ö Ü, Zahlen, ♥ und Leerzeichen</small>' : ''}</div>` : ''}
          ${p.info ? `<p class="konf-notiz" style="margin:0 0 10px"><b>ℹ</b> ${esc(p.info)}</p>` : ''}
          <p class="konf-widerruf" id="konf-wr" ${istEinzel(opt, st.text, motiv && motiv[0]) ? '' : 'hidden'}>⚠ ${WR_TEXT} (§ 312g Abs. 2 Nr. 1 BGB).</p>
          <div class="konf-gruppe"><b>Menge</b><div class="menge"><button type="button" data-m="-1">−</button><span>${st.menge}</span><button type="button" data-m="1">+</button></div></div>
          <div class="konf-los"><button class="knopf" id="konf-rein">In den Warenkorb</button><a href="#" id="konf-korb" style="font-weight:800;color:var(--orange-d)">${korb.length ? 'Zum Warenkorb ›' : ''}</a></div>
          <p class="konf-hinweis">Endpreis, gemäß § 19 UStG ohne Umsatzsteuer · zzgl. ${eur(VERSAND)} Versand oder kostenlos in Lünen abholen (dann 5 % Rabatt) · Lieferzeit ca. 14 Tage.</p>
        </div></div>`;
      if (p.vorschau === 'perlen') { st.form = motiv ? motiv[0] : 'Herzen'; perlenVorschau(inhalt.querySelector('#konf-canvas'), st, opt); } else
      faerben(inhalt.querySelector('#konf-canvas'), bildJetzt, (motiv && motiv[1]) ? (opt.fk || p.fk) : (gb.fk || opt.fk || p.fk), p.festeFarbe ? null : hex(st.farbe), opt.akzent ? hex(st.akzent) : null);
      inhalt.querySelectorAll('input[name=var]').forEach(r => r.onchange = () => { st.v = +r.value; zeichnen(); });
      inhalt.querySelectorAll('input[name=gr]').forEach(r => r.onchange = () => { st.g = +r.value; zeichnen(); });
      inhalt.querySelectorAll('.farben button').forEach(b => b.onclick = () => { st[b.dataset.art] = b.dataset.farbe; zeichnen(); });
      inhalt.querySelectorAll('.farbreiter button').forEach(b => b.onclick = () => { st.tab[b.dataset.art] = b.dataset.tab; zeichnen(); });
      inhalt.querySelectorAll('.menge button').forEach(b => b.onclick = () => { st.menge = Math.max(1, Math.min(20, st.menge + +b.dataset.m)); zeichnen(); });
      const t = inhalt.querySelector('#konf-text'); if (t) t.oninput = () => {
        if (opt.proZeichen) {   // nur erlaubte Zeichen, Höchstzahl Buchstaben, Preis + Vorschau sofort
          let z = zeichenVon(t.value); while (z.filter(c => c !== ' ').length > opt.maxZeichen) z.pop();
          const neu = z.join(''); if (neu !== t.value.toUpperCase()) t.value = neu;
          st.text = neu; preis = preisVon(); inhalt.querySelector('#konf-preis').innerHTML = eur(preis * st.menge) + (buchstaben(st.text) ? '' : ` <small style="font-size:15px;font-weight:700">+ ${eur(opt.proZeichen)} je Buchstabe</small>`);
          perlenVorschau(inhalt.querySelector('#konf-canvas'), st, opt);
        }
        st.text = opt.proZeichen ? st.text : t.value; const wr = inhalt.querySelector('#konf-wr'); if (wr) wr.hidden = !istEinzel(opt, st.text.trim(), motiv && motiv[0]); };
      const w = inhalt.querySelector('#konf-wahl'); if (w) w.onchange = () => { st.wahl = +w.value; zeichnen(); };
      inhalt.querySelector('#konf-korb').onclick = e => { e.preventDefault(); zeigeKorb(); };
      inhalt.querySelector('#konf-rein').onclick = () => {
        if (opt.pflicht && !st.text.trim()) { t.focus(); t.style.borderColor = '#d32f2f'; return; }
        if (opt.proZeichen && !buchstaben(st.text)) { t.focus(); t.style.borderColor = '#d32f2f'; return; }
        korb.push({ id, v: st.v, variante: vn, preis, farbe: p.festeFarbe || st.farbe, akzent: opt.akzent ? st.akzent : '', dritt: opt.dritt ? st.dritt : '', text: opt.text ? st.text.trim() : '', motiv: motiv ? motiv[0] : '', g: st.g, menge: st.menge, einzel: istEinzel(opt, opt.text ? st.text.trim() : '', motiv && motiv[0]) });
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
  const details = p => [p.motiv && `${P[p.id].listeName || 'Motiv'}: ${p.motiv}`, p.farbe && `${P[p.id].farbName || 'Farbe'}: ${p.farbe}`, p.akzent && `${(P[p.id].akzentName || 'Schrift')}: ${p.akzent}`, p.dritt && `${P[p.id].drittName || 'Drittfarbe'}: ${p.dritt}`, p.text && `Text: „${p.text}“`].filter(Boolean).join(' · ');

  function zeigeKorb() {
    const s = summen();
    inhalt.innerHTML = `<div class="korb"><h3>🛒 Dein Warenkorb</h3>
      ${korb.length ? korb.map((p, i) => `<div class="korb-pos"><img src="${P[p.id].bild}" alt="">
          <div><b>${p.menge}× ${esc(P[p.id].name)}</b><small>${esc(p.variante)}</small><small>${esc(details(p))}</small>${einzelVon(p) ? `<small class="wr">⚠ ${WR_TEXT}</small>` : ''}<button class="weg" data-i="${i}">Entfernen</button></div>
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
      <label class="rechtlich"><input type="checkbox" id="agb-ok"> <span>Ich habe die <a href="agb.html" target="_blank">AGB</a> und die <a href="widerruf.html" target="_blank">Widerrufsbelehrung</a> gelesen. Mir ist bekannt, dass für Artikel mit Namen, Gravur oder eigenem Foto/Motiv, die eigens für mich angefertigt werden (im Warenkorb mit ⚠ markiert), kein Widerrufsrecht besteht.</span></label>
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
      const zeilen = korb.map(p => `${p.menge}× ${P[p.id].name} – ${p.variante} – ${details(p)} – ${eur(p.preis * p.menge)}${einzelVon(p) ? ' – EINZELANFERTIGUNG (kein Widerruf)' : ''}`);
      const body = `Hallo Your Wish 3D,\n\nich möchte bestellen:\n\n${zeilen.join('\n')}\n\nZwischensumme: ${eur(s2.waren)}\n${s2.rabatt ? `Abholrabatt 5 %: −${eur(s2.rabatt)}\n` : ''}Versand: ${s2.versand ? eur(s2.versand) : 'Abholung in Lünen'}\nGesamt: ${eur(s2.gesamt)}\n\n${lieferung === 'versand' ? 'Lieferadresse:\n\n' : ''}Name:\n\nViele Grüße\n\n— bitte diese Zeile nicht löschen —\n${auftragscode(s2)}`;
      location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Bestellung über yourwish3d.github.io')}&body=${encodeURIComponent(body)}`;
    };
    if (PAYPAL_CLIENT_ID && korb.length) paypalKnoepfe();
    auf();
  }

  // Maschinenlesbarer Auftragscode für die Auftragszentrale (PC-App): einfach die ganze Mail dort einfügen
  const auftragscode = s => {
    const daten = { nr: 'YW3D-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
      datum: new Date().toISOString(), lieferung, summen: s,
      pos: korb.map(p => ({ id: p.id, v: p.v ?? Math.max(0, P[p.id].varianten.findIndex(v => v[0] === p.variante)), variante: p.variante, farbe: p.farbe, akzent: p.akzent, dritt: p.dritt || "", text: p.text, motiv: p.motiv || "", groesse: p.g ?? null, menge: p.menge, preis: p.preis, widerruf: !einzelVon(p) })) };
    return 'YW3D1:' + btoa(unescape(encodeURIComponent(JSON.stringify(daten)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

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
            items: korb.map(p => ({ name: `${P[p.id].name} – ${p.variante}`.slice(0, 127), description: ((einzelVon(p) ? 'EINZELANF. kein Widerruf · ' : '') + details(p)).slice(0, 127) || undefined,
              sku: `${p.id}|${p.v ?? Math.max(0, P[p.id].varianten.findIndex(v => v[0] === p.variante))}`, quantity: String(p.menge), unit_amount: { currency_code: 'EUR', value: p.preis.toFixed(2) }, category: 'PHYSICAL_GOODS' }))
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
