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

/* ==================== Gran Motor de Emojis (100% local) ====================
   Diccionario multilingüe (en · es · fr · de · pt): busca palabras de la
   biografía y les coloca automáticamente el emoji que les pega. */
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
    if(total + 3 > budget || total >= 120) break;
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
      if(total + 3 > budget || total >= 120) break;
      const mm = matches[i];
      if(decorated.has(mm.word)) continue;
      node.nodeValue = node.nodeValue.slice(0, mm.end) + " " + mm.emoji + node.nodeValue.slice(mm.end);
      decorated.add(mm.word);
      total += mm.emoji.length + 1;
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
  if(!raw) return 0;
  const re = nameToRegex(raw);
  if(!re) return 0;
  for(const node of collectTextNodes()){
    let p = node.parentElement, skip = false;
    while(p && p !== editor){
      const t = p.tagName;
      if(t === "B" || t === "STRONG" || t === "A" || t === "CODE" || t === "PRE"){ skip = true; break; }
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
    const budget = LIMITS.bioMax - getEditorText().length;
    if(budget < 8){ showToast(dict.errBioMax); return; }
    let inserted = boldTeamName();
    inserted += emojiInsert(budget, teamNameWords());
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