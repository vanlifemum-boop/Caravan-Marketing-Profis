/* ============================================================
   ===  HIER DEINE E-MAIL-ADRESSE EINTRAGEN  ==================
   ============================================================
   Ersetze nur den Text zwischen den Anführungszeichen.
   Die Anführungszeichen und das Semikolon müssen stehen bleiben.
   Das ist die einzige Stelle in dieser Datei, die du ändern musst.
   ============================================================ */

const EMPFAENGER = "check@caravan-marketing-profis.de";

/* ============================================================
   Ab hier nichts mehr ändern.
   ============================================================ */

/* =========================================================
   1) Beschlagene Scheibe — Camper folgt dem Finger
   ========================================================= */
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv      = document.getElementById('beschlag');
  const camper  = document.getElementById('camper');
  const hinweis = document.getElementById('hinweis');
  const knopf   = document.getElementById('freiwischen');
  const scheibe = document.getElementById('scheibe');
  if(!cv) return;

  const ctx = cv.getContext('2d');
  let B=0, H=0, dpr=1;
  let letzterX=null, letzterY=null, richtung=1, winkel=0;
  let angefasst=false, weggeblendet=false, druecktGerade=false;
  let startX=0, startY=0, strecke=0;

  function beschlagen(){
    const r = scheibe.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    B = r.width; H = r.height;
    cv.width = Math.round(B*dpr); cv.height = Math.round(H*dpr);
    cv.style.width = B+'px'; cv.style.height = H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);

    const g = ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,   'rgba(223,234,232,.88)');
    g.addColorStop(0.55,'rgba(214,228,226,.94)');
    g.addColorStop(1,   'rgba(203,220,218,.97)');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = g;
    ctx.fillRect(0,0,B,H);

    ctx.fillStyle = 'rgba(255,255,255,.5)';
    const anzahl = Math.min(900, Math.round(B*H/900));
    for(let i=0;i<anzahl;i++){
      ctx.beginPath();
      ctx.arc(Math.random()*B, Math.random()*H, Math.random()*1.7+.3, 0, 6.283);
      ctx.fill();
    }
  }

  function wischen(x,y){
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    if(letzterX===null) ctx.moveTo(x,y); else ctx.moveTo(letzterX,letzterY);
    ctx.lineTo(x,y);
    ctx.lineWidth = 52; ctx.stroke();
    ctx.globalAlpha = .35; ctx.lineWidth = 74; ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function camperSetzen(x,y){
    if(letzterX!==null){
      const dx = x-letzterX, dy = y-letzterY;
      if(Math.hypot(dx,dy) > 2){
        if(Math.abs(dx) > 1) richtung = dx < 0 ? -1 : 1;
        const basis = (Math.abs(dx) < 1) ? 1 : dx*richtung;
        const ziel = Math.atan2(dy, basis) * (180/Math.PI);
        winkel += (Math.max(-22, Math.min(22, ziel)) - winkel) * .25;
      }
    }
    camper.style.transform =
      'translate('+(x-39)+'px,'+(y-30)+'px) rotate('+winkel.toFixed(2)+'deg) scaleX('+richtung+')';
    camper.style.opacity = '1';
  }

  function zug(x,y){ camperSetzen(x,y); wischen(x,y); letzterX = x; letzterY = y; }
  function ende(){ letzterX = null; letzterY = null; }
  function ersteBeruehrung(){ if(!angefasst){ angefasst = true; hinweis.style.opacity = '0'; } }

  /* Die Scheibe liegt über dem Text und damit auch über den beiden
     Schaltflächen im Hero. Ein Tippen ohne Wischbewegung wird deshalb
     an das Element darunter weitergereicht, sonst wäre der Haupt-CTA
     bis zum Freiwischen nicht anklickbar. */
  function durchreichen(clientX, clientY){
    cv.style.pointerEvents = 'none';
    const unten = document.elementFromPoint(clientX, clientY);
    cv.style.pointerEvents = '';
    const ziel = unten && unten.closest('a[href], button');
    if(ziel) ziel.click();
  }

  cv.addEventListener('pointerdown', e => {
    druecktGerade = true; ersteBeruehrung();
    startX = e.clientX; startY = e.clientY; strecke = 0;
    const r = cv.getBoundingClientRect();
    zug(e.clientX-r.left, e.clientY-r.top);
  });

  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    const x = e.clientX-r.left, y = e.clientY-r.top;
    if(druecktGerade){
      strecke = Math.max(strecke, Math.hypot(e.clientX-startX, e.clientY-startY));
    }
    if(e.pointerType === 'mouse'){ ersteBeruehrung(); zug(x,y); }
    else if(druecktGerade){ ersteBeruehrung(); zug(x,y); }
  }, {passive:true});

  cv.addEventListener('pointerup', e => {
    if(druecktGerade && strecke < 8) durchreichen(e.clientX, e.clientY);
    druecktGerade = false; ende();
  });

  cv.addEventListener('pointercancel', () => { druecktGerade = false; ende(); });

  cv.addEventListener('pointerleave', () => {
    druecktGerade = false; ende(); camper.style.opacity = '0';
  });

  function vorfuehren(){
    const start = performance.now(), dauer = 2100;
    function bild(t){
      const p = Math.min((t-start)/dauer, 1);
      zug(-40 + p*(B+80), H*0.44 + Math.sin(p*Math.PI*1.8)*H*0.16);
      if(p < 1 && !angefasst) requestAnimationFrame(bild);
      else { ende(); camper.style.opacity = '0'; }
    }
    requestAnimationFrame(bild);
  }

  function freigeben(){
    if(weggeblendet) return;
    weggeblendet = true;
    cv.style.opacity = '0'; hinweis.style.opacity = '0'; camper.style.opacity = '0';
    setTimeout(() => { cv.style.pointerEvents = 'none'; knopf.style.display = 'none'; }, 800);
  }
  knopf.addEventListener('click', freigeben);
  setTimeout(freigeben, 14000);

  window.addEventListener('resize', () => { if(!weggeblendet){ beschlagen(); ende(); } });

  beschlagen();
  setTimeout(vorfuehren, 550);
})();

/* =========================================================
   2) Messekalender
   ========================================================= */
(function(){
const events=[["2027-01-08","2027-01-10","TOURISMA & Caravaning","Messe Magdeburg","https://www.tc-magdeburg.com/besuchen"],["2027-01-08","2027-01-10","Reisen & Caravaning","Messe Chemnitz","https://www.reisen-caravaning-chemnitz.de/"],["2027-01-15","2027-01-17","Reisemesse Zwickau","Sparkassen-Arena, Zwickau","https://www.kultourz.de/reisemesse-fuer-aussteller.php"],["2027-01-15","2027-01-17","CARAVAN FREIZEIT REISEN","Weser-Ems-Hallen Oldenburg","https://www.caravan-freizeit-reisen.de/fuer-besucher/"],["2027-01-16","2027-01-24","CMT","Messe Stuttgart","https://www.messe-stuttgart.de/cmt/programm/buehnen-events/cmt-wissenrallye/"],["2027-01-29","2027-01-31","Reisemesse Dresden","Messe Dresden","https://www.messe-dresden.de/veranstaltung/reisemesse-dresden-2027"],["2027-02-04","2027-02-07","REISEN & CARAVANING Hamburg","Messe Hamburg","https://www.messe-stuttgart.de/cmt/messe/weitere-urlaubsmessen/"],["2027-02-10","2027-02-14","ABF","Messe Hannover","https://www.abf-hannover.de/de/"],["2027-02-10","2027-02-14","f.re.e","Messe München","https://free-muenchen.de/de/messe/"],["2027-02-13","2027-02-14","Reisen & Freizeit Messe Saar","Saarbrücken","https://www.ccsaar.de/events/reisen-freizeit-messe-2027/"],["2027-02-24","2027-02-28","Reise + Camping","Messe Essen","https://www.reise-camping.de/tickets/index-7.html"],["2027-03-10","2027-03-14","Freizeit, Touristik & Garten","Messe Nürnberg","https://www.freizeitmesse.de/ueber-die-messe/messeprofil"],["2027-03-17","2027-03-21","Urlaub Freizeit Reisen – IBO","Messe Friedrichshafen","https://www.ibo-messe.de/"],["2027-03-19","2027-03-21","Boot-Camping-Fahrrad","HanseMesse Rostock","https://www.expotecgmbh.de/en/events/boot-camping-cycling-rostock-2027/"],["2027-04-08","2027-04-11","Leben, Wohnen, Freizeit","Messe Ulm","https://veranstaltungen.ulm.de/leoonline/portals/ulm/veranstaltungen/id/49317/Leben%2C%20Wohnen%2C%20Freizeit/Ulm-Messe/Freizeit/"],["2027-04-17","2027-04-18","Camping, Caravan, Outdoor & Sport","Messehalle Straubing","https://campingcos.de/"],["2027-05-21","2027-05-23","Camper & Vanlife Event","Jagdschloss Springe","https://www.mikroabenteuer.events/"],["2027-05-27","2027-05-30","Abenteuer & Allrad","Bad Kissingen","https://www.abenteuer-allrad.de/messe-infos/faq-haeufig-gestellte-fragen"],["2027-08-27","2027-09-05","CARAVAN SALON Düsseldorf","Messe Düsseldorf · Preview Day 27.08.","https://www.caravan-salon.de/de/Daten_Fakten"]];
const pending=[["Caravanfrühling","Münster","https://www.mevelo.de/caravan-fruehling/"],["Ferien & Freizeit","Cottbus","https://www.cmt-cottbus.de/veranstaltungen/"]];
function berlinDate(now=new Date()){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');}
function label(a,b){const s=a.split('-'),e=b.split('-');return s[1]===e[1]?s[2]+'.–'+e[2]+'.'+e[1]+'.':s[2]+'.'+s[1]+'.–'+e[2]+'.'+e[1]+'.';}
function render(today=berlinDate()){let list=document.querySelector('#messeliste');list.replaceChildren();let visible=events.filter(e=>e[1]>=today).sort((a,b)=>a[0].localeCompare(b[0]));let year='';for(let [start,end,name,place,url] of visible){let y=start.slice(0,4);if(year!==y){year=y;let h=document.createElement('h3');h.className='m-jahr';h.textContent=y;list.append(h);}let row=document.createElement('div');row.className='m-zeile';let date=document.createElement('div');date.className='m-datum';date.textContent=label(start,end);date.setAttribute('aria-label',start+' bis '+end);let d=document.createElement('div');d.className='m-name';let a=document.createElement('a');a.textContent=name;a.href=url;a.target='_blank';a.rel='noopener noreferrer';let small=document.createElement('small');small.textContent=place;d.append(a,small);row.append(date,d);list.append(row);}document.querySelector('.m-status').textContent=visible.length + (visible.length===1 ? ' bestätigter kommender Termin' : ' bestätigte kommende Termine') + ' · Stand 28.12.2026';if(!visible.length){list.textContent='Aktuell sind keine bestätigten kommenden Termine in dieser Auswahl.';}}
if (!document.querySelector('#messeliste')) return;
for (let [name,place,url] of pending){let li=document.createElement('li'),a=document.createElement('a');a.href=url;a.textContent=name+' · '+place;a.target='_blank';a.rel='noopener noreferrer';li.append(a, document.createTextNode(' – Termin 2027 noch nicht bestätigt.'));document.querySelector('#pending').append(li)};render();
})();
/* =========================================================
   3) Marketing-Check → E-Mail
   ========================================================= */
(function(){
  const wert = n => {
    const el = document.querySelector('input[name="'+n+'"]:checked');
    return el ? el.value : '';
  };
  const mehrfach = n =>
    [...document.querySelectorAll('input[name="'+n+'"]:checked')].map(e => e.value);
  const feld = id => document.getElementById(id).value.trim();

  const daten = () => ({
    betrieb:    wert('betrieb'),
    leistungen: mehrfach('leistung'),
    stand:      wert('stand'),
    zeit:       wert('zeit'),
    firma:      feld('f-betrieb'),
    ort:        feld('f-ort'),
    web:        feld('f-web'),
    name:       feld('f-name'),
    mail:       feld('f-mail'),
    tel:        feld('f-tel'),
    rueckruf:   feld('f-rueckruf'),
    text:       feld('f-text')
  });

  function zusammenfassen(){
    const d = daten(), t = [];
    if(d.betrieb)           t.push('Betrieb: ' + d.betrieb);
    if(d.leistungen.length) t.push('Soll besser werden: ' + d.leistungen.join(', '));
    if(d.stand)             t.push('Stand: ' + d.stand);
    if(d.zeit)              t.push('Zeitrahmen: ' + d.zeit);
    if(d.firma || d.ort)    t.push('Absender: ' + [d.firma, d.ort].filter(Boolean).join(', '));
    document.getElementById('zusammenfassung').textContent =
      t.length ? t.join('\n') : 'Noch nichts ausgewählt.';
  }

  document.querySelectorAll('.check input, .check textarea').forEach(el => {
    el.addEventListener('input', zusammenfassen);
    el.addEventListener('change', zusammenfassen);
  });

  function fehlend(d){
    const f = [];
    if(!d.betrieb)           f.push('die Art des Betriebs (Frage 1)');
    if(!d.leistungen.length) f.push('mindestens einen Punkt bei Frage 2');
    if(!d.firma)             f.push('den Firmennamen');
    if(!d.ort)               f.push('den Ort');
    if(!d.web)               f.push('die Website oder einen Profil-Link');
    if(!d.name)              f.push('den Ansprechpartner');
    if(!d.mail)              f.push('die E-Mail-Adresse');
    return f;
  }

  function nachricht(d){
    const z = ['Guten Tag,','','wir möchten den kostenlosen Caravan-Marketing-Check anfragen.','',
               'Betrieb: '+d.firma, 'Ort: '+d.ort, 'Art des Betriebs: '+d.betrieb,
               'Website / Profil: '+d.web,
               '', 'Das soll besser werden:'];
    d.leistungen.forEach(l => z.push('- ' + l));
    z.push('');
    if(d.stand) z.push('Aktueller Stand: ' + d.stand);
    if(d.zeit)  z.push('Zeitrahmen: ' + d.zeit);
    if(d.text){ z.push('', 'Ziel für die nächsten sechs Monate:', d.text); }
    z.push('', 'Kontakt:', d.name, d.mail);
    if(d.tel)      z.push(d.tel);
    if(d.rueckruf) z.push('Erreichbar: ' + d.rueckruf);
    z.push('', 'Freundliche Grüße', d.name);
    return z.join('\n');
  }

  function melden(text, art){
    const m = document.getElementById('meldung');
    m.textContent = text; m.className = art;
  }

  function pruefen(){
    const d = daten(), f = fehlend(d);
    if(f.length){ melden('Es fehlt noch: ' + f.join(', ') + '.', 'fehler'); return null; }
    return d;
  }

  document.getElementById('btn-mail').addEventListener('click', () => {
    const d = pruefen(); if(!d) return;
    const koerper = nachricht(d);
    if(koerper.length > 1700){
      melden('Ihr Text ist sehr lang. Bitte „Text kopieren" verwenden — sonst schneiden manche ' +
             'Mailprogramme ihn ab.', 'fehler');
      return;
    }
    window.location.href = 'mailto:' + EMPFAENGER +
      '?subject=' + encodeURIComponent('Caravan-Marketing-Check – ' + d.firma + ', ' + d.ort) +
      '&body='    + encodeURIComponent(koerper);
    melden('Ihr Mailprogramm öffnet sich. Falls nicht, nutzen Sie „Text kopieren".', 'ok');
  });

  document.getElementById('btn-kopie').addEventListener('click', async () => {
    const d = pruefen(); if(!d) return;
    const text = 'An: ' + EMPFAENGER + '\nBetreff: Caravan-Marketing-Check – ' +
                 d.firma + ', ' + d.ort + '\n\n' + nachricht(d);
    try{
      await navigator.clipboard.writeText(text);
      melden('Kopiert. Fügen Sie den Text in eine neue E-Mail an ' + EMPFAENGER + ' ein.', 'ok');
    }catch(e){
      melden('Kopieren hat nicht geklappt. Schreiben Sie uns direkt an ' + EMPFAENGER + '.', 'fehler');
    }
  });
})();
