/* ==================== Tutorial de inicio ==================== */
const TUT_KEY = "lms_tutorial_hidden";
let tutStep = 1;
function tutShowStep(n){
  tutStep = Math.max(1, Math.min(4, n));
  document.querySelectorAll('.tut-step').forEach(s=>s.classList.toggle('show', +s.getAttribute('data-step') === tutStep));
  document.querySelectorAll('.tut-dots span').forEach((d,i)=>d.classList.toggle('on', i+1 === tutStep));
  document.getElementById('tutPrev').style.visibility = (tutStep === 1) ? 'hidden' : 'visible';
  document.getElementById('tutNext').textContent = (tutStep === 4) ? I18N[currentLang].tutStart : I18N[currentLang].tutNext;
}
function tutorialNav(dir){ if(tutStep === 4 && dir === 1){ closeTutorial(); return; } tutShowStep(tutStep + dir); }
function openTutorial(){ tutShowStep(1); document.getElementById('tutorial').classList.add('show'); }
function closeTutorial(){
  const box = document.getElementById('tutorial');
  if(box) box.classList.remove('show');
  if(document.getElementById('tutDontShow').checked){ try{ localStorage.setItem(TUT_KEY, "1"); }catch(e){} }
}
function initTutorial(){
  let hidden = false;
  try{ hidden = localStorage.getItem(TUT_KEY) === "1"; }catch(e){}
  if(!hidden) openTutorial();
}
document.querySelectorAll('.tut-dots span').forEach((d,i)=>d.addEventListener('click', ()=>tutShowStep(i+1)));
document.getElementById('tutHelpBtn').addEventListener('click', ()=>{ document.getElementById('tutDontShow').checked = false; openTutorial(); });
document.getElementById('tutDontShow').addEventListener('change', e=>{ try{ e.target.checked ? localStorage.setItem(TUT_KEY, "1") : localStorage.removeItem(TUT_KEY); }catch(err){} });
document.addEventListener('keydown', e=>{ if(e.key === "Escape" && document.getElementById('tutorial').classList.contains('show')) closeTutorial(); });

/* ==================== Función Mágica — markdown + emojis (100% local) ====================
   Aplica automáticamente TODOS los elementos markdown disponibles a la bio
   (títulos ## y ###, negrita, cursiva, negrita+cursiva, listas con viñetas,
   listas numeradas, tablas, enlaces, imágenes, código en línea, bloques de
   código, divisores) y además, con un diccionario multilingüe (en · es · fr ·
   de · pt), coloca el emoji que le pega a cada palabra. El markdown que el
   usuario ya escribió o aplicó con la barra de herramientas se conserva
   intacto: la Función Mágica solo añade, nunca borra. */
const EMOJI_LEXICON = [
["♟️","chess ajedrez échecs échec schach xadrez game games juego juegos partie parties spiel spiele jogo jogos"],
["♔","king kings rey reyes roi rois könig könige rei reis"],
["♕","queen queens reina reinas dame dames königin rainha"],
["♖","rook rooks torre torres tour tours turm türme"],
["♗","bishop bishops alfil alfiles fou fous läufer bispo bispos"],
["♘","knight knights caballo caballos cavalier cavaliers springer cavalo"],
["♙","pawn pawns peón peones pion pions bauer bauern peão peões"],
["🏁","checkmate jaque matt"],
["⚡","blitz blitzes blitzpartien"],
["🚀","bullet rocket cohete cohetes fusée fusées rakete raketen foguete"],
["⏩","rapid rapide rapidas rápidas schnell schnelle"],
["🏆","tournament tournaments torneo torneos tournoi tournois turnier turniere torneio torneios trophy trophies trofeo trofeos trophée trophées trophäe trophäen troféu troféus"],
["🏅","win wins winning victoria victorias victoire victoires sieg siege vitória vitórias medal medalla médaille medaille medalha"],
["🥇","champion champions campeón campeones meister mestre grandmaster granmaestro grand maître großmeister gold oro"],
["🤝","draw draws tablas nul remis empate empates fairplay"],
["📈","rating ratings elo classement wertung"],
["🧠","strategy estrategia estrategias stratégie stratégies strategie estratégia estratégias brain cerebro cerveau gehirn cérebro genius génie genie gênio"],
["⚔️","tactics táctica tácticas tactique tactiques taktik taktiken tática táticas"],
["📖","opening openings apertura aperturas ouverture ouvertures eröffnung eröffnungen abertura aberturas book libro libros livre livres buch bücher"],
["👑","endgame endgames final finales finale endspiel endspiele crown corona crowns coronas couronne krone kronen coroa coroas grandmaster granmaestro grand maître großmeister grande mestre"],
["🧩","puzzle puzzles rompecabezas problema problemas exercice exercices aufgabe aufgaben"],
["📚","study studies estudio estudios étude études studie studien estudo estudos"],
["🔍","analysis análisis analyse analyses analyse análises"],
["⏱️","clock reloj relojes horloge uhr uhren relógio"],
["🖥️","engine motor engines motores moteur moteurs"],
["🏟️","arena arenas arène arènes"],
["🪜","ladder échelle leiter escada escalera"],
["👥","team teams equipo equipos équipe équipes squad escuadrón"],
["🏠","club clubs hogar casa maison home clube clubes"],
["🎮","player players jugador jugadores joueur joueurs spieler jogadores gamers videojuegos videogames"],
["🎓","student students estudiante estudiantes élève élèves schüler escola escuela école schule universidad université universität universidade"],
["🧑‍🏫","teacher profesor profesora professeur lehrer lehrerin professor professora maestro"],
["🔰","beginner beginners principiante principiantes débutant débutants anfänger iniciante iniciantes novato novatos novice novices"],
["👋","hello hola bonjour salut hallo olá greeting greetings"],
["🤗","welcome bienvenido bienvenida bienvenidos bienvenue willkommen bem-vindo bem-vinda"],
["➕","join joins unirse unir rejoindre beitreten juntar junte"],
["👤","member members miembro miembros membre membres mitglied mitglieder membro membros"],
["🎉","fun fiesta fiestas party parties fête fêtes feier feiern festa festas celebration celebración célébration celebração"],
["❤️","love loves amor amours liebe lieben heart hearts corazón corazones cœur cœurs herz herzen coração corações"],
["🔥","fire fuego fuegos feu hot caliente chaud fogo quente heiß"],
["⭐","star stars estrella estrellas étoile étoiles stern sterne estrela"],
["✨","magic magia magie sparkle sparkles brillante brillar éclat glitzer cintilar brilho"],
["💪","strong fuerte fort stark train entrenar entrenamiento entraîner trainieren treinar fuerza force"],
["🐢","slow lento lentos lente lents lent langsam lentas tortuga tortue schildkröte tartaruga"],
["🌙","night noche noches nuit nuits nacht nächte noites noite luna lune mond lua moons"],
["☀️","summer verano veranos été sommer verão sun sol soleil sonne soles"],
["❄️","winter invierno inviernos hiver winters inverno snow nieve neige schnee neve"],
["🌸","spring primavera printemps frühling flor flores flower flowers fleur fleurs blume blumen"],
["🍂","autumn otoño otoños automne herbst outono"],
["🍀","luck suerte lucky afortunado chance chances glück glücklich sorte sortudo"],
["😂","laugh risa risas joke broma bromas witz witze blague rire lachen riso piada piadas"],
["😊","smile sonrisa sonreír sourire lächeln sorriso happy feliz felices heureux heureuse glücklich felizes"],
["🙏","respect respeto thanks gracias thank dank danke obrigado respect"],
["🚫","banned ban prohibido prohibida interdit interdite verboten proibido proibida"],
["❌","cheat trampa trampas triche trapaça trapaças"],
["✅","fair limpio juste loyal sauber correto correcto korrekt correct"],
["📜","rules reglas regla règles règle regeln regra regras"],
["📅","event evento eventos événement événements events kalender calendario calendrier calendário horario horarios schedule agenda"],
["💬","chat chats discord"],
["📺","stream streams streaming directo directos diffusions streamen transmissão transmissões"],
["🎥","video videos vídeo vídeos vidéo vidéos filme film"],
["🌐","web website websites sitio sitios site sites webseite mundo world monde welt"],
["🌍","world país países pays país land länder planeta planet tierra terre erde"],
["🔗","link links enlace enlaces lien liens ligação ligações vínculo vinculo"],
["☕","coffee café cafés kaffee"],
["🍵","tea té tee chá"],
["🍺","beer cerveza cervezas bière bières bier cerveja cervejas"],
["🍷","wine vino vinos wein vinho vinhos"],
["🍕","pizza pizzas"],
["🍰","cake pastel pasteles gâteau gâteaux kuchen bolo bolos torta"],
["🎂","birthday cumpleaños anniversaire anniversaires geburtstag aniversário aniversários"],
["🎁","gift regalo regalos cadeau cadeaux geschenk geschenke presente presentes"],
["🐱","cat cats gato gatos chat chats katze katzen"],
["🐶","dog dogs perro perros chien chiens hund hunde cachorro cachorros"],
["🐴","horse horses cheval chevaux pferd pferde"],
["🦊","fox zorro zorros renard renards fuchs füchse raposa raposas"],
["🐺","wolf lobos lobo loups loup wölfe"],
["🦁","lion león leones lions löwe löwen leão leões"],
["🦅","eagle águila águilas aigle aigles adler águia águias"],
["🐉","dragon dragón dragones dragons drachen dragão dragões"],
["🦄","unicorn unicornio licorne einhorn unicórnio"],
["🦈","shark tiburón tiburones requin requins hai haie tubarão tubarões"],
["🐝","bee abeja abejas abeille abeilles biene bienen abelha abelhas"],
["🦉","owl búho lechuza hibou chouette eule eulen coruja corujas"],
["🐻","bear oso osos ours bär bären urso ursos"],
["🐼","panda pandas"],
["🐧","penguin pingüino pingüinos pingouin pingouins pinguin pinguine pinguim pinguins"],
["🐸","frog rana ranas grenouille grenouilles frosch frösche sapo sapos"],
["🐍","snake serpiente serpientes serpent serpents schlange schlangen cobra cobras"],
["🌊","wave ola olas vague vagues welle wellen onda ondas"],
["🌈","rainbow arcoíris arc-en-ciel regenbogen arco-íris"],
["🌪️","storm tormenta tormentas tempête tempêtes sturm stürme tempestade tempestades"],
["💎","diamond diamante diamantes diamant diamants joya joyas jewel jewels joyau joyaux juwel juwelen joia joias"],
["👻","ghost fantasma fantasmas fantôme fantômes geist geister"],
["🛸","ufo ovni ovnis soucoupe"],
["🎄","christmas navidad noël weihnachten natal"],
["⚽","football fútbol soccer balompié fußball futebol"],
["🏀","basketball baloncesto basket basket-ball basquete"],
["🎸","guitar guitarra guitars guitare gitarre"],
["🎹","piano pianos"],
["🎵","music música canción canciones song songs chanson chansons lied lieder canção canções"],
["🎨","art arte arts creatividad création kreativ criativo criatividade"],
["✍️","write escribir écrire schreiben escrever writing escritura"],
["📰","news noticias noticia nouvelles nachrichten notícia notícias"],
["💻","computer computadora computadoras ordinateur ordinateurs laptop laptops portable portables"],
["📱","phone teléfono teléfonos téléphone téléphones handy celular celulares smartphone smartphones"],
["📷","photo photos foto fotos photographie fotografie fotografias"],
["🎯","goal goals objetivo objetivos mission missions objectif objectifs ziel ziele missão missões target meta metas"],
["💭","dream dreams sueño sueños rêve rêves traum träume sonho sonhos"],
["⏰","time tiempo temps hora horas hour hours heure heures zeit"],
["♾️","always siempre forever toujours immer sempre eternal eterno éternel ewig"],
["🆕","new nuevo nueva nuevos nuevas nouveau nouvelle neu nova novo novas"],
["🆓","free gratis libre gratuit gratuite kostenlos grátis"],
["🔝","top tops cima alto haut oben"],
["💯","best mejor mejores perfect perfecto perfecta parfait parfaite perfekt perfeito perfeito incredible increíble increíbles incroyable erstaunlich incrível fantastic fantastique fantastisch fantástico"],
["👍","good bueno buena buenos buenas bien bon gut gute bom boa"],
["👎","bad mal mala malo mauvais schlecht mau"],
["🤩","awesome espectacular espectaculares spectacular spectaculaire spektakulär espetacular genial fabuloso fabuleux"],
["🎖️","expert experts experto expertos veterano veteranos vétéran veterans veteran experience experiência"],
["🧭","leader líder líderes leaders liderança anführer"],
["⚓","captain capitán capitaine kapitän capitão capitães"],
["🚪","open abierto abierta ouvert ouverte offen aberto aberta"],
["❓","question questions pregunta preguntas frage fragen pergunta perguntas"],
["💡","idea ideas idea idéia idéias idee ideen"],
["🔮","future futuro avenir zukunft"],
["🕊️","peace paz paix frieden"],
["🛡️","battle batalla batallas bataille batailles schlacht batalha batalhas defense defensa défense verteidigung defesa escudo"],
["🥈","silver plata argent silber prata"],
["🥉","bronze bronce bronze"],
["🏝️","island isla islas île îles insel inseln ilha ilhas"],
["🗺️","map maps mapa mapas carte cartes karte karten"],
["✈️","travel viajar viajes voyage voyages reisen viagem viagens trip trips"],
["🌻","sunflower girasol girasoles tournesol sonnenblume girassol"],
["🌹","rose rosas rosen rosa"],
["🌵","cactus kaktus cactos"],
["🧀","cheese queso quesos fromage fromages käse queijo queijos"],
["🥑","avocado aguacate avocat abacate"],
["🤖","robot robots"],
["🏰","castle castillo castillos château châteaux schloss castelo castelos"],
["🚲","bicycle bici bicicleta vélo bike bikes fahrrad"],
["📣","announce anuncio anuncios annonce ankündigung anúncio anúncios"],
["🕯️","candle vela bougie kerze"]
];
function normWord(w){
  return String(w || "").toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
const EMOJI_MAP = (function(){
  const m = new Map();
  for(const pair of EMOJI_LEXICON){
    for(const w of pair[1].split(/\s+/)){
      if(!w) continue;
      const key = normWord(w);
      if(key.length >= 3 && !m.has(key)) m.set(key, pair[0]);
    }
  }
  return m;
})();
const WORD_RE = /[\p{L}\p{N}][\p{L}\p{N}'\u2019-]*/gu;
function emojiLookup(word){
  const n = normWord(word);
  if(EMOJI_MAP.has(n)) return { emoji: EMOJI_MAP.get(n), key: n };
  if(n.length > 3 && n.endsWith("s")){
    for(const cand of [n.slice(0, -1), n.slice(0, -2), n.slice(0, -1) + "e"]){
      if(cand.length >= 3 && EMOJI_MAP.has(cand)) return { emoji: EMOJI_MAP.get(cand), key: cand };
    }
  }
  const ap = Math.max(n.indexOf("'"), n.indexOf("\u2019"));
  if(ap >= 0){
    const tail = n.slice(ap + 1);
    if(tail.length >= 3 && EMOJI_MAP.has(tail)) return { emoji: EMOJI_MAP.get(tail), key: tail };
  }
  return null;
}
function hasEmojiNear(s){
  if(!s) return false;
  for(const ch of Array.from(s)){
    const cp = ch.codePointAt(0);
    if(cp !== 0xFE0F && cp !== 0x200D && isEmojiCodePoint(cp)) return true;
  }
  return false;
}
function collectTextNodes(){
  const out = [];
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, { acceptNode(n){
    const p = n.parentElement;
    if(!p) return NodeFilter.FILTER_REJECT;
    const t = p.tagName;
    return (t === "A" || t === "CODE" || t === "PRE" || t === "SCRIPT" || t === "STYLE") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
  } });
  while(walker.nextNode()) out.push(walker.currentNode);
  return out;
}
function teamNameWords(){
  const raw = document.getElementById('teamName').value.trim();
  const out = new Set();
  for(const w of raw.split(/[^\p{L}\p{N}]+/u)){
    const n = normWord(w);
    if(n.length >= 3) out.add(n);
  }
  return out;
}
function emojiInsert(budget, skip){
  let total = 0;
  const decorated = new Set();
  for(const node of collectTextNodes()){
    if(total + 9 > budget || total >= 120) break;
    const text = node.nodeValue;
    if(!text) continue;
    const matches = [];
    WORD_RE.lastIndex = 0;
    let m;
    while((m = WORD_RE.exec(text)) !== null){
      const word = normWord(m[0]);
      if(decorated.has(word)) continue;
      if(skip && skip.has(word)) continue;
      const res = emojiLookup(m[0]);
      if(!res) continue;
      const end = m.index + m[0].length;
      if(hasEmojiNear(text.slice(end, end + 3))) continue;
      if(hasEmojiNear(text.slice(Math.max(0, m.index - 3), m.index))) continue;
      matches.push({ word: res.key, end: end, emoji: res.emoji });
    }
    for(let i = matches.length - 1; i >= 0; i--){
      const mm = matches[i];
      if(decorated.has(mm.word)) continue;
      const cost = emojiToDecimalString(mm.emoji).length + 1;
      if(total + cost > budget || total >= 120) break;
      node.nodeValue = node.nodeValue.slice(0, mm.end) + " " + mm.emoji + node.nodeValue.slice(mm.end);
      decorated.add(mm.word);
      total += cost;
    }
  }
  return total;
}
const ACCENT_CLASS = { a:"[aàáâãäå]", e:"[eèéêë]", i:"[iìíîï]", o:"[oòóôõö]", u:"[uùúûü]", c:"[cç]", n:"[nñ]" };
function nameToRegex(name){
  const norm = normWord(name).replace(/[^a-z0-9]+/g, " ");
  if(norm.replace(/\s/g, "").length < 3) return null;
  let out = "";
  for(const ch of norm){
    if(ch === " ") out += "\\s+";
    else if(ACCENT_CLASS[ch]) out += ACCENT_CLASS[ch];
    else if(/[a-z0-9]/.test(ch)) out += ch;
    else return null;
  }
  try{ return new RegExp("(?<![\p{L}\p{N}])" + out + "(?![\p{L}\p{N}])", "iu"); }
  catch(e){ try{ return new RegExp(out, "i"); }catch(e2){ return null; } }
}
function boldTeamName(){
  const raw = document.getElementById('teamName').value.trim();
  if(!raw || !magicCan(5)) return 0;
  const re = nameToRegex(raw);
  if(!re) return 0;
  for(const node of collectTextNodes()){
    let p = node.parentElement, skip = false;
    while(p && p !== editor){
      const t = p.tagName;
      if(t === "B" || t === "STRONG" || t === "A" || t === "CODE" || t === "PRE" || /^H[1-6]$/.test(t)){ skip = true; break; }
      p = p.parentElement;
    }
    if(skip) continue;
    const m = re.exec(node.nodeValue || "");
    if(!m) continue;
    try{
      const range = document.createRange();
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const b = document.createElement('b');
      range.surroundContents(b);
      return 1;
    }catch(e){ return 0; }
  }
  return 0;
}
function markdownifyBio(){
  /* Función Mágica: si la bio no tiene título, agrega markdown —
     1) si el primer bloque es una línea corta sin frases completas, la
        convierte en título H2 (## Título);
     2) si no, inserta un título H2 con el nombre del equipo al inicio. */
  if(editor.querySelector('h1,h2,h3,h4,h5,h6')) return 0;
  let node = editor.firstChild;
  while(node && ((node.nodeType === 3 && !node.nodeValue.trim()) || (node.nodeType === 1 && node.tagName === 'BR'))) node = node.nextSibling;
  if(!node) node = editor.firstChild;
  if(!node) return 0;
  const looksLikeTitle = (txt) => {
    const t = txt.trim();
    if(!t || t.length > 60) return false;
    if(/[.!?;:]/.test(t)) return false; /* una frase completa no es un título */
    return true;
  };
  if(node.nodeType === 3 && looksLikeTitle(node.nodeValue)){
    if(!magicCan(4)) return 0;
    const h = document.createElement('h2');
    node.parentNode.insertBefore(h, node);
    h.appendChild(node);
    return 1;
  }
  if(node.nodeType === 1){
    const tag = node.tagName;
    if((tag === 'P' || tag === 'DIV') && !node.querySelector('p,div,h1,h2,h3,h4,h5,h6,table,ul,ol,pre,hr') && looksLikeTitle(node.textContent || "")){
      if(!magicCan(4)) return 0;
      const h = document.createElement('h2');
      while(node.firstChild) h.appendChild(node.firstChild);
      node.parentNode.replaceChild(h, node);
      return 1;
    }
  }
  const name = (document.getElementById('teamName').value || "").trim();
  if(!name || !magicCan(name.length + 7)) return 0;
  const h = document.createElement('h2');
  h.textContent = name;
  editor.insertBefore(h, editor.firstChild);
  return 1;
}
/* ---------- Función Mágica: reglas para aplicar todo el markdown ---------- */
const MAGIC_TABLE_HEADS = { en:["Item","Detail"], es:["Dato","Detalle"], fr:["Élément","Détail"], de:["Eintrag","Details"], pt:["Item","Detalhe"] };
const KV_RE = /^\s*([^:]{2,25}?)\s*:\s+(.{2,90})$/;
const LABEL_RE = /^\s*(.{2,40}?)\s*:\s*$/;
const URL_RE = /(?<![\w"'>=)(\[])(https?:\/\/[^\s<>()"']{4,200})/g;
const IMG_EXT_RE = /\.(png|jpe?g|gif|webp|svg|bmp|avif)(?:[?#].*)?$/i;
const SAN_CORE = "(?:O-O-O|O-O|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8](?:=[QRBN])?)[+#!?]*";
const SAN_NUM = "(?:\\d{1,3}(?:\\.\\.\\.|\\.)\\s*)?";
const SAN_RUN_RE = new RegExp("(?<![\\p{L}\\p{N}])(?:" + SAN_NUM + SAN_CORE + "(?:\\s+" + SAN_NUM + SAN_CORE + ")*)(?![\\p{L}\\p{N}])", "gu");

function mdExportLength(){
  let md = "";
  for(const child of editor.childNodes) md += nodeToMarkdown(child);
  return md.replace(/\n{3,}/g, "\n\n").trim().length;
}
function magicCan(cost){ return mdExportLength() + cost <= LIMITS.bioMax; }
function blockText(n){ return (n.nodeType === 3 ? n.nodeValue : (n.textContent || "")); }
function isTransformable(n){
  if(n.nodeType === 3) return n.nodeValue.trim().length > 0;
  if(n.nodeType !== 1) return false;
  const t = n.tagName;
  if(t === "BR" || /^(H[1-6]|UL|OL|TABLE|PRE|HR|A|IMG|BLOCKQUOTE)$/.test(t)) return false;
  if(n.querySelector && n.querySelector('h1,h2,h3,h4,h5,h6,ul,ol,table,pre,hr,a,img')) return false;
  return true;
}
function moveContents(src, dest){
  if(src.nodeType === 3){ dest.appendChild(document.createTextNode(src.nodeValue)); return; }
  while(src.firstChild) dest.appendChild(src.firstChild);
}
/* Tablas: dos o más líneas seguidas «Clave: Valor» se convierten en tabla */
function magicTable(){
  const kids = Array.from(editor.childNodes);
  let made = 0, i = 0;
  while(i < kids.length){
    const firstM = isTransformable(kids[i]) ? blockText(kids[i]).trim().match(KV_RE) : null;
    if(!firstM || !/[\p{L}]/u.test(firstM[1])){ i++; continue; }
    const rows = [];
    let j = i;
    while(j < kids.length && isTransformable(kids[j])){
      const m = blockText(kids[j]).trim().match(KV_RE);
      if(!m || !/[\p{L}]/u.test(m[1])) break;
      rows.push({ node: kids[j], key: m[1], val: m[2] });
      j++;
    }
    if(rows.length >= 2 && magicCan(rows.length * 10 + 10)){
      const heads = MAGIC_TABLE_HEADS[currentLang] || MAGIC_TABLE_HEADS.en;
      const tbl = document.createElement('table');
      const thead = document.createElement('thead');
      const trh = document.createElement('tr');
      for(const h of heads){ const th = document.createElement('th'); th.textContent = h; trh.appendChild(th); }
      thead.appendChild(trh); tbl.appendChild(thead);
      const tbody = document.createElement('tbody');
      for(const r of rows){
        const tr = document.createElement('tr');
        const td1 = document.createElement('td'); td1.textContent = r.key;
        const td2 = document.createElement('td'); td2.textContent = r.val;
        tr.appendChild(td1); tr.appendChild(td2); tbody.appendChild(tr);
      }
      tbl.appendChild(tbody);
      editor.insertBefore(tbl, rows[0].node);
      for(const r of rows) editor.removeChild(r.node);
      made++;
    }
    i = (j > i) ? j : i + 1;
  }
  return made;
}
/* Listas: líneas con viñeta/numeración se vuelven listas reales; varias
   líneas cortas seguidas también se agrupan como lista con viñetas */
function magicSplitMarker(txt){
  let m = txt.match(/^\s*([-*•·])\s+(.+)$/);
  if(m) return { ordered: false, text: m[2] };
  m = txt.match(/^\s*(\d{1,2})[.)]\s+(.+)$/);
  if(m) return { ordered: true, text: m[2] };
  return null;
}
function magicItemLine(txt){
  return txt.length > 0 && txt.length <= 50 && txt.split(/\s+/).length >= 2 && !/[.!?;:,]$/.test(txt) && !/[\p{L}\p{N}]:/.test(txt);
}
function magicLists(){
  const kids = Array.from(editor.childNodes);
  let made = 0, i = 0;
  while(i < kids.length){
    if(!isTransformable(kids[i])){ i++; continue; }
    const first = magicSplitMarker(blockText(kids[i]).trim());
    if(first){
      const ordered = first.ordered;
      const items = [];
      let j = i;
      while(j < kids.length && isTransformable(kids[j])){
        const mk = magicSplitMarker(blockText(kids[j]).trim());
        if(!mk || mk.ordered !== ordered) break;
        items.push(kids[j]);
        j++;
      }
      const list = document.createElement(ordered ? 'ol' : 'ul');
      for(const it of items){
        const li = document.createElement('li');
        moveContents(it, li);
        const t = li.firstChild;
        if(t && t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/^\s*(?:[-*•·]|\d{1,2}[.)])\s+/, "");
        list.appendChild(li);
      }
      editor.insertBefore(list, items[0]);
      for(const it of items) editor.removeChild(it);
      made++; i = j; continue;
    }
    const run = [];
    let j = i;
    while(j < kids.length && isTransformable(kids[j])){
      const t = blockText(kids[j]).trim();
      if(magicSplitMarker(t) || !magicItemLine(t)) break;
      run.push(kids[j]); j++;
    }
    if(run.length >= 2 && magicCan(run.length * 2 + 2)){
      const ul = document.createElement('ul');
      for(const node of run){ const li = document.createElement('li'); moveContents(node, li); ul.appendChild(li); }
      editor.insertBefore(ul, run[0]);
      for(const node of run) editor.removeChild(node);
      made++;
    }
    i = (j > i) ? j : i + 1;
  }
  return made;
}
/* Negrita: etiquetas «Clave:» completas y la clave de líneas «Clave: Valor» */
function magicBoldLabels(){
  let made = 0;
  for(const node of Array.from(editor.childNodes)){
    if(!isTransformable(node) || made >= 4) continue;
    const txt = blockText(node).trim();
    let m;
    if((m = txt.match(LABEL_RE)) && txt.length <= 42){
      if(!magicCan(5)) continue;
      const p = document.createElement('p');
      const b = document.createElement('b');
      b.textContent = m[1] + ":";
      p.appendChild(b);
      editor.insertBefore(p, node);
      editor.removeChild(node);
      made++; continue;
    }
    if((m = txt.match(KV_RE)) && /[\p{L}]/u.test(m[1]) && !magicSplitMarker(txt)){
      if(!magicCan(5)) continue;
      let tn = (node.nodeType === 3) ? node : node.firstChild;
      while(tn && tn.nodeType !== 3) tn = tn.nextSibling;
      if(!tn || !tn.parentElement || tn.parentElement === editor) continue;
      const mm = tn.nodeValue.match(/^\s*([^:]{2,25}?)\s*:/);
      if(!mm) continue;
      try{
        const range = document.createRange();
        range.setStart(tn, 0);
        range.setEnd(tn, mm[0].length);
        const b = document.createElement('b');
        range.surroundContents(b);
        made++;
      }catch(e){}
    }
  }
  return made;
}
/* Títulos H3: líneas sueltas cortas sin puntuación de frase */
function magicSubheads(){
  let made = 0;
  const kids = Array.from(editor.childNodes);
  for(let i = 1; i < kids.length && made < 3; i++){
    const node = kids[i];
    if(!isTransformable(node)) continue;
    const txt = blockText(node).trim();
    if(txt.length < 3 || txt.length > 40) continue;
    if(/[.!?;:]/.test(txt)) continue;
    if(!/[\p{L}]/u.test(txt)) continue;
    if(magicSplitMarker(txt)) continue;
    if(/^["“«'’]/.test(txt)) continue;
    if(txt.split(/\s+/).length > 5) continue;
    if(!magicCan(5)) continue;
    const h3 = document.createElement('h3');
    moveContents(node, h3);
    editor.replaceChild(h3, node);
    made++;
  }
  return made;
}
/* Divisor: una línea horizontal justo después del primer título */
function magicDivider(){
  if(editor.querySelector('hr')) return 0;
  let first = null;
  for(const n of editor.childNodes){
    if(n.nodeType === 1 && /^H[1-6]$/.test(n.tagName)){ first = n; break; }
  }
  if(!first) return 0;
  let count = 0;
  for(const n of editor.childNodes){ if(n.nodeType === 1 || (n.nodeType === 3 && n.nodeValue.trim())) count++; }
  if(count < 4 || !magicCan(4)) return 0;
  const hr = document.createElement('hr');
  editor.insertBefore(hr, first.nextSibling);
  return 1;
}
/* Negrita + cursiva: una línea-mote entre comillas */
function magicBoldItalic(){
  for(const node of Array.from(editor.childNodes)){
    if(!isTransformable(node)) continue;
    const txt = blockText(node).trim();
    if(txt.length < 4 || txt.length > 90) continue;
    if(!/^["“«'’][^"“»'’]+["”»'’]$/.test(txt)) continue;
    if(node.querySelector && node.querySelector('b,i,a,code')) continue;
    if(!magicCan(7)) continue;
    const p = document.createElement('p');
    const b = document.createElement('b');
    const it = document.createElement('i');
    b.appendChild(it);
    moveContents(node, it);
    p.appendChild(b);
    editor.replaceChild(p, node);
    return 1;
  }
  return 0;
}
/* Cursiva: paréntesis aclaratorios */
function magicItalic(){
  let made = 0;
  for(const node of collectTextNodes()){
    if(made >= 5) break;
    let p = node.parentElement, skip = false;
    while(p && p !== editor){
      const t = p.tagName;
      if(t === "I" || t === "EM" || t === "B" || t === "STRONG" || t === "A" || t === "CODE" || t === "PRE" || /^H[1-6]$/.test(t)){ skip = true; break; }
      p = p.parentElement;
    }
    if(skip) continue;
    const text = node.nodeValue;
    if(!text || !text.includes("(")) continue;
    const re = /(\([^()\n]{2,60}\))/g;
    const hits = [];
    let m;
    while((m = re.exec(text)) !== null) hits.push(m);
    for(let k = hits.length - 1; k >= 0 && made < 5; k--){
      if(!magicCan(2)) continue;
      try{
        const range = document.createRange();
        range.setStart(node, hits[k].index);
        range.setEnd(node, hits[k].index + hits[k][0].length);
        const it = document.createElement('i');
        range.surroundContents(it);
        made++;
      }catch(e){}
    }
  }
  return made;
}
/* Bloque de código: un párrafo compuesto solo de jugadas de ajedrez */
function magicCodeBlock(){
  for(const node of Array.from(editor.childNodes)){
    if(!isTransformable(node)) continue;
    const txt = blockText(node).trim();
    if(txt.length < 8) continue;
    SAN_RUN_RE.lastIndex = 0;
    const runs = txt.match(SAN_RUN_RE) || [];
    if(runs.length === 0) continue;
    const tokens = runs.join(" ").trim().split(/\s+/).length;
    const rest = txt.replace(SAN_RUN_RE, "").replace(/\s+/g, "");
    if(tokens < 3 || /[\p{L}\p{N}]/u.test(rest)) continue;
    if(!magicCan(txt.length + 10)) continue;
    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.textContent = txt;
    pre.appendChild(code);
    editor.replaceChild(pre, node);
    return 1;
  }
  return 0;
}
/* Código en línea: secuencias de jugadas de ajedrez */
function magicInlineCode(){
  let made = 0;
  for(const node of collectTextNodes()){
    if(made >= 4) break;
    const text = node.nodeValue;
    if(!text) continue;
    SAN_RUN_RE.lastIndex = 0;
    const hits = [];
    let m;
    while((m = SAN_RUN_RE.exec(text)) !== null){
      if(m[0].trim().split(/\s+/).length >= 2) hits.push({ index: m.index, len: m[0].length });
    }
    for(let k = hits.length - 1; k >= 0 && made < 4; k--){
      const h = hits[k];
      if(!magicCan(h.len + 2)) continue;
      try{
        const range = document.createRange();
        range.setStart(node, h.index);
        range.setEnd(node, h.index + h.len);
        const code = document.createElement('code');
        range.surroundContents(code);
        made++;
      }catch(e){}
    }
  }
  return made;
}
/* Enlaces e imágenes: una URL suelta se convierte en enlace (o en imagen si
   termina en .png/.jpg/…) */
function magicLinks(){
  let made = 0;
  const dict = I18N[currentLang];
  for(const node of collectTextNodes()){
    if(made >= 6) break;
    const text = node.nodeValue;
    if(!text || text.indexOf("http") === -1) continue;
    URL_RE.lastIndex = 0;
    const hits = [];
    let m;
    while((m = URL_RE.exec(text)) !== null) hits.push({ raw: m[1], index: m.index });
    for(let k = hits.length - 1; k >= 0 && made < 6; k--){
      const url = hits[k].raw.replace(/[.,;:!?]+$/, "");
      const start = hits[k].index;
      const isImg = IMG_EXT_RE.test(url);
      const cost = isImg ? ((dict.imageDefaultAlt || "Image").length + 5) : (url.length + 4);
      if(!magicCan(cost)) continue;
      try{
        const range = document.createRange();
        range.setStart(node, start);
        range.setEnd(node, start + url.length);
        let el;
        if(isImg){
          el = document.createElement('img');
          el.setAttribute('src', url);
          el.setAttribute('alt', dict.imageDefaultAlt || "Image");
        }else{
          el = document.createElement('a');
          el.setAttribute('href', url);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
          el.textContent = url;
        }
        range.deleteContents();
        range.insertNode(el);
        made++;
      }catch(e){}
    }
  }
  return made;
}
let emojiBusy = false;
function emojiEnhance(){
  if(emojiBusy) return;
  const dict = I18N[currentLang];
  if(!editorUnlocked){ showToast(dict.errTeamName); onOverlayClick(); return; }
  emojiBusy = true;
  const btn = document.getElementById('emojiBtn');
  const label = btn.querySelector('span');
  btn.disabled = true; btn.classList.add('loading'); label.textContent = dict.emojiWorking;
  try{
    if(mdExportLength() > LIMITS.bioMax - 8){ showToast(dict.errBioMax); return; }
    let inserted = 0;
    const steps = [markdownifyBio, magicCodeBlock, magicTable, magicLists, magicBoldLabels, magicSubheads, magicDivider, boldTeamName, magicBoldItalic, magicItalic, magicInlineCode, magicLinks];
    for(const step of steps){ try{ inserted += step() || 0; }catch(e){ console.warn("Función Mágica:", e); } }
    const budget = LIMITS.bioMax - mdExportLength();
    if(budget > 0) inserted += emojiInsert(budget, teamNameWords());
    exportMarkdown(); updateCharCounter();
    showToast(inserted > 0 ? dict.emojiDone : dict.emojiEmpty);
  }finally{
    btn.disabled = false; btn.classList.remove('loading'); label.textContent = dict.emojiBtn;
    emojiBusy = false;
  }
}

/* Init */
const initialLang = detectBrowserLang();
applyLang(initialLang);
document.getElementById('langSelect').value = initialLang;
document.getElementById('langSelect').addEventListener('change', e=>applyLang(e.target.value)); applyTheme(detectBrowserTheme()); document.getElementById('themeBtn').addEventListener('click', ()=>{ userPickedTheme = true; const cur = document.body.dataset.theme; const idx = THEMES.indexOf(cur); applyTheme(THEMES[(idx + 1) % THEMES.length]);
}); if(window.matchMedia){ const mq = window.matchMedia('(prefers-color-scheme: dark)'); const onChange = e => { if(userPickedTheme) return; applyTheme(e.matches ? 'dark' : 'light'); }; mq.addEventListener ? mq.addEventListener('change', onChange) : mq.addListener(onChange);
} document.getElementById('teamName').addEventListener('input', ()=>{ const ok = validateTeamName(false); setEditorLocked(!ok); updateButtons();
}); editor.addEventListener('input', ()=>{ exportMarkdown(); updateCharCounter(); });
document.getElementById('editorOverlay').addEventListener('click', onOverlayClick); document.addEventListener('keydown', e=>{ if(e.key === "Escape"){ if(document.getElementById('linkModal').classList.contains('show')) closeLinkModal(); if(document.getElementById('imageModal').classList.contains('show')) closeImageModal(); if(document.getElementById('tableModal').classList.contains('show')) closeTableModal(); }
}); window.addEventListener('DOMContentLoaded', ()=>{ setEditorLocked(true); exportMarkdown(); updateCharCounter(); updatePreview(); initTutorial();
});
