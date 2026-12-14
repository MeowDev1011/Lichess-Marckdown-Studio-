const LIMITS = { teamNameMin:3, teamNameMax:30, bioMin:30, bioMax:2000 };
const UPLOAD_URL = "https://imgbb-uploader.cuentalichess89.workers.dev/"; var I18N = window.I18N || {};
const SUPPORTED = ["en","es","fr","de","pt"];
const THEMES = ["light","dark","blue"];
let currentLang = "en";
let userPickedTheme = false;
let editorUnlocked = false;
let savedRange = null;
let pendingImageUrl = ""; function applyLang(lang){ if(!SUPPORTED.includes(lang)) lang = "en"; currentLang = lang; document.documentElement.lang = lang; const dict = I18N[lang]; document.querySelectorAll("[data-i18n]").forEach(el=>{ const key = el.getAttribute("data-i18n"); if(dict[key] !== undefined) el.textContent = dict[key]; }); updateTeamHint(); updateCharCounter(); try{ tutShowStep(tutStep); }catch(e){} }
function detectBrowserLang(){ const list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"]; for(const tag of list){ const code = tag.slice(0,2).toLowerCase(); if(SUPPORTED.includes(code)) return code; } return "en";
}
function detectBrowserTheme(){ return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
}
function updateThemeIcon(){ const t = document.body.dataset.theme; const iconId = t === 'dark' ? '#i-sun' : (t === 'blue' ? '#i-moon' : '#i-drop'); document.getElementById('themeIcon').setAttribute('href', iconId);
}
function updateLogo(theme){ const img = document.getElementById('brandLogo'); if(!img) return; const target = (theme === 'light') ? 'logo.png' : 'logo_black_blue.png'; if(img.getAttribute('src') !== target){ img.style.display = ''; if(img.nextElementSibling) img.nextElementSibling.style.display = 'none'; img.setAttribute('src', target); }
}
function applyTheme(theme){ if(!THEMES.includes(theme)) theme = 'light'; document.body.dataset.theme = theme; updateThemeIcon(); updateLogo(theme);
} function validateTeamName(showError){ const input = document.getElementById('teamName'); const hint = document.getElementById('teamHint'); const name = input.value.trim(); const dict = I18N[currentLang]; let msg = dict.teamHint, ok = true, isError = false; if(name.length === 0){ msg = dict.teamHint; ok = false; } else if(name.length < LIMITS.teamNameMin){ msg = dict.teamHintMin; ok = false; isError = true; } else if(name.length > LIMITS.teamNameMax){ msg = dict.teamHintMax; ok = false; isError = true; } else if(/lichess/i.test(name)){ msg = dict.teamHintLichess; ok = false; isError = true; } else { msg = dict.teamHintOk; } hint.textContent = msg; hint.classList.toggle("error-msg", isError); hint.classList.toggle("success-msg", ok && name.length > 0); input.classList.toggle("error", isError); if(showError && ok && name.length > 0){ input.classList.add("field-highlight"); setTimeout(()=>input.classList.remove("field-highlight"), 1500); } return ok; }
function updateTeamHint(){ validateTeamName(false); } function getEditorText(){ return (document.getElementById('bioEditor').textContent || "").trim();
}
function updateCharCounter(){ const el = document.getElementById('charCounter'); const num = document.getElementById('charNum'); const max = document.getElementById('charMax'); const bar = document.getElementById('charBar'); if(!el || !num || !bar) return; const len = getEditorText().length; num.textContent = len; if(max) max.textContent = len; const pct = Math.min(100, (len / LIMITS.bioMax) * 100); bar.style.width = pct + "%"; el.classList.toggle("ok", len >= LIMITS.bioMin); el.classList.toggle("warn", len > LIMITS.bioMax);
} function setEditorLocked(locked){ editorUnlocked = !locked; const editor = document.getElementById('bioEditor'); const toolbar = document.getElementById('toolbar'); const overlay = document.getElementById('editorOverlay'); const banner = document.getElementById('banner'); editor.classList.toggle('locked', locked); toolbar.classList.toggle('locked', locked); overlay.classList.toggle('show', locked); if(locked) banner.classList.add('show'); else banner.classList.remove('show'); editor.setAttribute('contenteditable', locked ? 'false' : 'true');
}
function onOverlayClick(){ const input = document.getElementById('teamName'); input.classList.add('field-highlight'); input.focus(); setTimeout(()=>input.classList.remove('field-highlight'), 1600);
} const editor = document.getElementById('bioEditor'); document.getElementById('toolbar').addEventListener('mousedown', e=>{ if(e.target.closest('button')) e.preventDefault();
});
document.querySelectorAll('.toolbar button[data-cmd]').forEach(btn=>{ btn.addEventListener('click', ()=>{ if(!editorUnlocked) return; editor.focus(); document.execCommand(btn.dataset.cmd, false, null); exportMarkdown(); updateCharCounter(); });
});
document.querySelectorAll('.toolbar button[data-block]').forEach(btn=>{ btn.addEventListener('click', ()=>{ if(!editorUnlocked) return; editor.focus(); document.execCommand('formatBlock', false, btn.dataset.block); exportMarkdown(); updateCharCounter(); });
}); /* Bold + Italic */
document.getElementById('boldItalicBtn').addEventListener('click', ()=>{ if(!editorUnlocked) return; editor.focus(); const sel = window.getSelection(); if(!sel.rangeCount || sel.isCollapsed){ document.execCommand('insertHTML', false, '<b><i>text</i></b>'); } else { const range = sel.getRangeAt(0); const strong = document.createElement('b'); const em = document.createElement('i'); em.appendChild(range.extractContents()); strong.appendChild(em); range.insertNode(strong); } exportMarkdown(); updateCharCounter();
}); /* Divider */
document.getElementById('dividerBtn').addEventListener('click', ()=>{ if(!editorUnlocked) return; editor.focus(); document.execCommand('insertHTML', false, '<hr><p><br></p>'); exportMarkdown(); updateCharCounter();
}); /* Modal Enlace */
function openLinkModal(){ if(!editorUnlocked) return; const sel = window.getSelection(); let selected = ""; if(sel.rangeCount && !sel.isCollapsed) selected = sel.toString(); savedRange = (sel.rangeCount) ? sel.getRangeAt(0).cloneRange() : null; document.getElementById('linkTextInput').value = selected; document.getElementById('linkUrlInput').value = "https://"; document.getElementById('linkModal').classList.add('show'); setTimeout(()=>{ (selected ? document.getElementById('linkUrlInput') : document.getElementById('linkTextInput')).focus(); }, 50);
}
function closeLinkModal(){ document.getElementById('linkModal').classList.remove('show'); savedRange = null;
}
function confirmLink(){ const text = document.getElementById('linkTextInput').value.trim(); const url = document.getElementById('linkUrlInput').value.trim(); if(!url){ showToast(I18N[currentLang].linkError); return; } editor.focus(); const sel = window.getSelection(); sel.removeAllRanges(); if(savedRange) sel.addRange(savedRange); const finalText = text || url; document.execCommand('insertHTML', false, '<a href="' + url.replace(/"/g,'&quot;') + '" target="_blank" rel="noopener noreferrer">' + finalText + '</a>'); closeLinkModal(); exportMarkdown(); updateCharCounter();
}
document.getElementById('linkBtn').addEventListener('click', openLinkModal); /* Modal Tabla */
function openTableModal(){ if(!editorUnlocked) return; const sel = window.getSelection(); savedRange = (sel.rangeCount) ? sel.getRangeAt(0).cloneRange() : null; document.getElementById('tableRowsInput').value = 3; document.getElementById('tableColsInput').value = 2; document.getElementById('tableModal').classList.add('show'); setTimeout(()=>document.getElementById('tableRowsInput').focus(), 50);
}
function closeTableModal(){ document.getElementById('tableModal').classList.remove('show'); savedRange = null;
}
function confirmTable(){ const rows = Math.max(1, Math.min(20, parseInt(document.getElementById('tableRowsInput').value, 10) || 1)); const cols = Math.max(1, Math.min(10, parseInt(document.getElementById('tableColsInput').value, 10) || 1)); let html = '<table><thead><tr>'; for(let c = 0; c < cols; c++){ html += '<th>Header ' + (c+1) + '</th>'; } html += '</tr></thead><tbody>'; for(let r = 1; r < rows; r++){ html += '<tr>'; for(let c = 0; c < cols; c++){ html += '<td>Cell</td>'; } html += '</tr>'; } html += '</tbody></table><p><br></p>'; editor.focus(); const sel = window.getSelection(); sel.removeAllRanges(); if(savedRange) sel.addRange(savedRange); document.execCommand('insertHTML', false, html); closeTableModal(); exportMarkdown(); updateCharCounter();
}
document.getElementById('tableBtn').addEventListener('click', openTableModal); /* Subida de imagen vía Worker */
const imageInput = document.getElementById('imageInput'); document.getElementById('imageBtn').addEventListener('click', ()=>{ if(!editorUnlocked) return; const sel = window.getSelection(); savedRange = (sel.rangeCount) ? sel.getRangeAt(0).cloneRange() : null; imageInput.value = ""; imageInput.click();
}); imageInput.addEventListener('change', async e=>{ const file = e.target.files && e.target.files[0]; if(!file){ return; } if(!file.type.startsWith("image/")){ showToast(I18N[currentLang].imageSelect); return; } showToast(I18N[currentLang].imageUploading); try{ const fd = new FormData(); fd.append('image', file); const res = await fetch(UPLOAD_URL, { method: 'POST', body: fd }); const data = await res.json(); if(!data.url) throw new Error('Upload failed'); pendingImageUrl = data.url; document.getElementById('imageAltInput').value = ""; document.getElementById('imageModal').classList.add('show'); setTimeout(()=>document.getElementById('imageAltInput').focus(), 50); } catch(err){ console.error(err); showToast(I18N[currentLang].imageError); }
}); function closeImageModal(){ document.getElementById('imageModal').classList.remove('show'); pendingImageUrl = "";
}
function confirmImageAlt(){ const raw = document.getElementById('imageAltInput').value.trim(); const dict = I18N[currentLang]; const alt = raw || dict.imageDefaultAlt; const url = pendingImageUrl; if(!url){ closeImageModal(); return; } editor.focus(); const sel = window.getSelection(); sel.removeAllRanges(); if(savedRange) sel.addRange(savedRange); document.execCommand('insertHTML', false, '<img src="' + url.replace(/"/g,'&quot;') + '" alt="' + alt.replace(/"/g,'&quot;') + '">'); closeImageModal(); exportMarkdown(); updateCharCounter(); showToast(dict.imageUploaded);
} /* Markdown export */
function isEmojiCodePoint(cp){ if(cp === 0xFE0F || cp === 0x200D) return true; if(cp >= 0x1F300 && cp <= 0x1FAFF) return true; if(cp >= 0x1F000 && cp <= 0x1F2FF) return true; if(cp >= 0x1F1E6 && cp <= 0x1F1FF) return true; if(cp >= 0x2600 && cp <= 0x27BF) return true; if(cp >= 0x2B00 && cp <= 0x2BFF) return true; if(cp >= 0x2190 && cp <= 0x21FF) return true; if(cp >= 0x2300 && cp <= 0x23FF) return true; if(cp === 0x2764) return true; return false;
}
function emojiToDecimalString(text){ let out = ""; for(const ch of Array.from(text)){ const cp = ch.codePointAt(0); out += isEmojiCodePoint(cp) ? ("&#" + cp + ";") : ch; } return out;
}
function tableToMarkdown(tableNode){ const rows = []; tableNode.querySelectorAll('tr').forEach(tr => { const cells = []; tr.querySelectorAll('th, td').forEach(cell => { cells.push(Array.from(cell.childNodes).map(nodeToMarkdown).join("").trim() || " "); }); rows.push(cells); }); if(rows.length === 0) return ""; const headerRow = rows[0]; const dataRows = rows.slice(1); let md = "\n| " + headerRow.join(" | ") + " |\n"; md += "| " + headerRow.map(() => "---").join(" | ") + " |\n"; for(const row of dataRows){ md += "| " + row.join(" | ") + " |\n"; } return md + "\n";
}
function nodeToMarkdown(node){ if(node.nodeType === 3) return emojiToDecimalString(node.textContent); if(node.nodeType !== 1) return ""; const tag = node.tagName.toLowerCase(); if(tag === "table") return tableToMarkdown(node); if(tag === "hr") return "\n---\n"; const inner = Array.from(node.childNodes).map(nodeToMarkdown).join(""); switch(tag){ case "b": case "strong": return "**" + inner + "**"; case "i": case "em": return "*" + inner + "*"; case "u": return inner; case "code": return (node.parentNode && node.parentNode.tagName === "PRE") ? inner : "`" + inner + "`"; case "a":{ const href = node.getAttribute("href") || ""; return "[" + inner + "](" + href + ")"; } case "img":{ const src = node.getAttribute("src") || ""; const alt = node.getAttribute("alt") || I18N[currentLang].imageDefaultAlt; return "![" + alt + "](" + src + ")"; } case "h1": return "\n# " + inner + "\n"; case "h2": return "\n## " + inner + "\n"; case "h3": return "\n### " + inner + "\n"; case "h4": return "\n#### " + inner + "\n"; case "h5": return "\n##### " + inner + "\n"; case "h6": return "\n###### " + inner + "\n"; case "p": return "\n" + inner + "\n"; case "br": return "\n"; case "pre": { const code = node.textContent || ""; return "\n```\n" + code + "\n```\n"; } case "ul": case "ol": return "\n" + inner + "\n"; case "li":{ const parent = node.parentNode.tagName.toLowerCase(); if(parent === "ol"){ const idx = Array.from(node.parentNode.children).indexOf(node) + 1; return idx + ". " + inner.trim() + "\n"; } return "- " + inner.trim() + "\n"; } case "div": return inner + "\n"; default: return inner; }
}
function setOutput(el, text){ el.textContent = text; el.dataset.empty = (!text || text === "—") ? "true" : "false";
}
function exportMarkdown(){ let md = ""; for(const child of editor.childNodes) md += nodeToMarkdown(child); md = md.replace(/\n{3,}/g, "\n\n").trim(); setOutput(document.getElementById('mdOut'), md); updateButtons();
}
function updateButtons(){ const nameOk = validateTeamName(false); const len = getEditorText().length; const bioOk = len >= LIMITS.bioMin && len <= LIMITS.bioMax; document.getElementById('exportBtn').disabled = !(nameOk && bioOk); document.getElementById('downloadBtn').disabled = !(nameOk && bioOk);
}
function onExportClick(){ const nameOk = validateTeamName(true); const len = getEditorText().length; if(!nameOk){ showToast(I18N[currentLang].errTeamName); return; } if(len < LIMITS.bioMin){ showToast(I18N[currentLang].errBioMin); return; } if(len > LIMITS.bioMax){ showToast(I18N[currentLang].errBioMax); return; } exportMarkdown(); showToast(I18N[currentLang].mdCopied);
}
function slugifyTeamName(name){ return name.toLowerCase() .normalize("NFD").replace(/[\u0300-\u036f]/g,"") .replace(/[^a-z0-9]+/g, "_") .replace(/^_+|_+$/g, "");
}
function copyMd(){ const txt = document.getElementById('mdOut').textContent; if(!txt) return; navigator.clipboard.writeText(txt).then(()=>{ showToast(I18N[currentLang].mdCopied); }).catch(()=>fallbackCopy(txt, I18N[currentLang].mdCopied));
}
function downloadMd(){ const nameOk = validateTeamName(true); const len = getEditorText().length; if(!nameOk){ showToast(I18N[currentLang].errTeamName); return; } if(len < LIMITS.bioMin){ showToast(I18N[currentLang].errBioMin); return; } if(len > LIMITS.bioMax){ showToast(I18N[currentLang].errBioMax); return; } const name = document.getElementById('teamName').value.trim(); const md = document.getElementById('mdOut').textContent; if(!md) return; const slug = slugifyTeamName(name) || "team"; const filename = "team_bio_" + slug + ".md"; const blob = new Blob([md], {type:"text/markdown;charset=utf-8"}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); showToast(I18N[currentLang].downloaded + " " + filename);
}
function clearEditor(){ editor.innerHTML = ""; exportMarkdown(); updateCharCounter();
}
function loadExample(){ document.getElementById('teamName').value = "Core Chess Study"; validateTeamName(false); setEditorLocked(false); updateButtons(); editor.innerHTML = '<h2>Core Chess Study</h2>' + '<p>We are a <b>friendly</b> chess club for <i>classical</i> and blitz players. 😀♟️</p>' + '<h2>Rules</h2>' + '<ul><li>Play fair.</li><li>Respect everyone.</li></ul>'; exportMarkdown(); updateCharCounter();
} /* Conversor */
function emojiToDecimal(){ const input = document.getElementById('emojiIn').value; const out = []; for(const ch of Array.from(input)){ const cp = ch.codePointAt(0); if(cp === 32 || cp === 10 || cp === 13 || cp === 9) continue; if(isEmojiCodePoint(cp)) out.push("&#" + cp + ";"); } setOutput(document.getElementById('out'), out.length ? out.join(" ") : "");
}
function decimalToEmoji(){ const raw = document.getElementById('decIn').value.trim(); if(!raw){ setOutput(document.getElementById('out'), ""); return; } const parts = raw.split(/[\s,;]+/).filter(Boolean); let result = ""; for(const p of parts){ const clean = p.replace(/^&#/, "").replace(/;?$/, ""); const n = parseInt(clean, 10); result += (!isNaN(n) && n >= 0 && n <= 0x10FFFF) ? String.fromCodePoint(n) : "\uFFFD"; } setOutput(document.getElementById('out'), result);
}
function clearAll(){ document.getElementById('emojiIn').value = ""; document.getElementById('decIn').value = ""; setOutput(document.getElementById('out'), "");
}
function copyOut(){ const txt = document.getElementById('out').textContent; if(!txt) return; navigator.clipboard.writeText(txt).then(()=>{ showToast(I18N[currentLang].copied); }).catch(()=>fallbackCopy(txt, I18N[currentLang].copied));
}
function fallbackCopy(txt, msg){ const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); showToast(msg);
} /* Preview */
function escapeHTML(s){ return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function restoreEntities(s){ s = s.replace(/&amp;#(\d+);/g, "&#$1;"); s = s.replace(/&amp;#x([0-9a-fA-F]+);/g, "&#x$1;"); return s;
}
function inlineMarkdown(s){ s = s.replace(/`([^`]+)`/g, "<code>$1</code>"); s = s.replace(/\*\*\*([^*]+)\*\*\*/g, "<b><i>$1</i></b>"); s = s.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); s = s.replace(/(^|[^*])\*([^*]+)\*/g, "$1<i>$2</i>"); s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" style="max-width:100%;height:auto;border-radius:6px;margin:.4em 0">'); s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'); return s;
}
function isTableSeparator(line){ return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line);
}
function isTableRow(line){ return line.includes("|") && line.trim().startsWith("|");
}
function parseTableRow(line){ return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(c => c.trim());
}
function configureMarked(){
  if(!window.marked || configureMarked.done) return;
  configureMarked.done = true;
  marked.use({
    gfm: true,
    breaks: true,
    renderer: {
      link(token){ const href = String(token.href || ""); const safe = /^(https?:|mailto:|#)/i.test(href) ? href.replace(/"/g, "%22") : "#"; const title = token.title ? ' title="' + String(token.title).replace(/"/g, "&quot;") + '"' : ""; return '<a href="' + safe + '"' + title + ' target="_blank" rel="noopener noreferrer">' + this.parser.parseInline(token.tokens || []) + '</a>'; },
      image(token){ const href = String(token.href || "").replace(/"/g, "%22"); const alt = escapeHTML(String(token.text || "")); return '<img src="' + href + '" alt="' + alt + '" style="max-width:100%;height:auto;border-radius:6px;margin:.4em 0">'; },
      heading(token){ const d = Math.min(6, Math.max(2, token.depth)); return "<h" + d + ">" + this.parser.parseInline(token.tokens || []) + "</h" + d + ">"; }
    }
  });
}
function renderBio(source){
  if(!source || source.trim() === "") return "";
  configureMarked();
  if(window.marked){
    const safe = source.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return marked.parse(safe);
  }
  return renderBioFallback(source);
}
function renderBioFallback(source){ if(!source || source.trim() === "") return ""; let s = escapeHTML(source); s = restoreEntities(s); const lines = s.split(/\r?\n/); const out = []; let listOpen = null; let inCode = false; let codeBuf = []; const closeList = () => { if(listOpen){ out.push("</" + listOpen + ">"); listOpen = null; } }; for(let i = 0; i < lines.length; i++){ const line = lines[i]; /* Bloques de código ``` */ if(/^\s*```/.test(line)){ if(!inCode){ closeList(); inCode = true; codeBuf = []; } else { out.push("<pre><code>" + codeBuf.join("\n") + "</code></pre>"); inCode = false; codeBuf = []; } continue; } if(inCode){ codeBuf.push(line); continue; } /* Tabla: fila + separador */ if(isTableRow(line) && i+1 < lines.length && isTableSeparator(lines[i+1])){ closeList(); const header = parseTableRow(line); const rows = []; let j = i + 2; while(j < lines.length && isTableRow(lines[j]) && !isTableSeparator(lines[j])){ rows.push(parseTableRow(lines[j])); j++; } let tableHtml = "<table><thead><tr>"; for(const h of header) tableHtml += "<th>" + inlineMarkdown(h) + "</th>"; tableHtml += "</tr></thead><tbody>"; for(const r of rows){ tableHtml += "<tr>"; for(let c = 0; c < header.length; c++){ tableHtml += "<td>" + inlineMarkdown(r[c] || "") + "</td>"; } tableHtml += "</tr>"; } tableHtml += "</tbody></table>"; out.push(tableHtml); i = j - 1; continue; } /* Divisor: --- o *** */ if(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)){ closeList(); out.push("<hr>"); continue; } let m; if(m = line.match(/^######\s+(.*)$/)){ closeList(); out.push("<h6>" + inlineMarkdown(m[1]) + "</h6>"); continue; } if(m = line.match(/^#####\s+(.*)$/)){ closeList(); out.push("<h5>" + inlineMarkdown(m[1]) + "</h5>"); continue; } if(m = line.match(/^####\s+(.*)$/)){ closeList(); out.push("<h4>" + inlineMarkdown(m[1]) + "</h4>"); continue; } if(m = line.match(/^###\s+(.*)$/)){ closeList(); out.push("<h3>" + inlineMarkdown(m[1]) + "</h3>"); continue; } if(m = line.match(/^##\s+(.*)$/)){ closeList(); out.push("<h2>" + inlineMarkdown(m[1]) + "</h2>"); continue; } if(m = line.match(/^#\s+(.*)$/)){ closeList(); out.push("<h1>" + inlineMarkdown(m[1]) + "</h1>"); continue; } if(m = line.match(/^\s*[-*]\s+(.*)$/)){ if(listOpen !== "ul"){ closeList(); out.push("<ul>"); listOpen = "ul"; } out.push("<li>" + inlineMarkdown(m[1]) + "</li>"); continue; } if(m = line.match(/^\s*\d+\.\s+(.*)$/)){ if(listOpen !== "ol"){ closeList(); out.push("<ol>"); listOpen = "ol"; } out.push("<li>" + inlineMarkdown(m[1]) + "</li>"); continue; } if(line.trim() === ""){ closeList(); continue; } closeList(); out.push("<p>" + inlineMarkdown(line) + "</p>"); } if(inCode) out.push("<pre><code>" + codeBuf.join("\n") + "</code></pre>"); closeList(); return out.join("\n");
}
function updatePreview(){ const src = document.getElementById('previewIn').value; document.getElementById('previewOut').innerHTML = renderBio(src);
}
document.getElementById('previewIn').addEventListener('input', updatePreview); /* Toast */
let toastTimer;
function showToast(msg){ const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove('show'), 2200);
}
