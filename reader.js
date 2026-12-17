const urlParams = new URLSearchParams(window.location.search);
const mangaId = parseInt(urlParams.get('id'), 10);
const dbMangaId = parseInt(urlParams.get('db'), 10);
const mangaTitle = document.getElementById('mangaTitle');
const imageContainer = document.getElementById('imageContainer');

const legacyMangaData = [
    { id: 1, title: 'One Piece', chapter: 'Chapter 1', genre: 'Action, Adventure, Fantasy', cover: 'assets/manga/one-piece/cover.jpg', pages: Array.from({length:51},(_,i)=>`assets/manga/one-piece/ch-1/1 (${i+1}).jpg`) },
    { id: 2, title: 'Ruri Dragon', chapter: 'Chapter 1', genre: 'Fantasy, Comedy, Slice Of Life', cover: 'assets/manga/Ruri-Dragon/cover.jpg', pages: Array.from({length:46},(_,i)=>`assets/manga/Ruri-Dragon/ch-1/1 (${i+1}).jpg`) },
    { id: 3, title: 'One Punch Man', chapter: 'Chapter 1', genre: 'Action, Comedy, Superhero', cover: 'assets/manga/one-punch-man/cover.jpg', pages: Array.from({length:18},(_,i)=>`assets/manga/one-punch-man/ch-1/1 (${i+1}).png`) },
    { id: 4, title: 'Dragon Ball', chapter: 'Chapter 1', genre: 'Action, Adventure, Martial arts, Fantasy', cover: 'assets/manga/Dragon-ball/cover.webp', pages: Array.from({length:17},(_,i)=>`assets/manga/Dragon-ball/ch-1/1 (${i+1}).jpg`) },
    { id: 5, title: 'I Dont Want To Play Matchmaker', chapter: 'Chapter 1', genre: 'Romance, Comedy, School Life', cover: 'assets/manga/I-Dont-Want-to-Play-Matchmaker/cover.jpg', pages: Array.from({length:14},(_,i)=>`assets/manga/I-Dont-Want-to-Play-Matchmaker/ch-1/1 (${i+1}).jpg`) },
    { id: 6, title: 'Backstabbed in a Backwater Dungeon', chapter: 'Chapter 1', genre: 'Action, Fantasy', cover: 'assets/manga/Backstabbed-in-a-Backwater-Dungeon/cover.jpg', pages: Array.from({length:74},(_,i)=>`assets/manga/Backstabbed-in-a-Backwater-Dungeon/ch-1/1 (${i+1}).jpg`) },
    { id: 7, title: 'Sakamoto Days', chapter: 'Chapter 1', genre: 'Action, Comedy, Shounen', cover: 'assets/manga/Sakamoto-Days/cover.webp', pages: Array.from({length:52},(_,i)=>`assets/manga/Sakamoto-Days/ch-1/1 (${i+1}).jpg`) },
    { id: 8, title: 'Black Clover', chapter: 'Chapter 1', genre: 'Action, Fantasy', cover: 'assets/manga/Black-Clover/cover.jpg', pages: Array.from({length:51},(_,i)=>`assets/manga/Black-Clover/ch-1/1 (${i+1}).jpg`) },
    { id: 9, title: 'Seitokai ni mo Ana wa Aru', chapter: 'Chapter 1', genre: 'Comedy, Romance, School', cover: 'assets/manga/seitokai-ni-mo-ana-wa-aru/cover.webp', pages: Array.from({length:16},(_,i)=>`assets/manga/seitokai-ni-mo-ana-aru/ch-1/1 (${i+1}).jpg`) }
];

function saveHistory(item) {
    let history = JSON.parse(localStorage.getItem('mangaHistory')) || [];
    history = history.filter(entry => String(entry.id) !== String(item.id));
    history.unshift({ id: item.id, title: item.title, chapter: item.chapter, cover: item.cover, readAt: new Date().toLocaleString('id-ID') });
    localStorage.setItem('mangaHistory', JSON.stringify(history));
}
function renderPages(pages) {
    imageContainer.querySelectorAll('img').forEach(img => img.remove());
    if (!pages.length) { const p=document.createElement('p'); p.textContent='Chapter ini belum memiliki halaman.'; imageContainer.appendChild(p); return; }
    pages.forEach(path => { const img=document.createElement('img'); img.src=path; img.alt='Halaman manga'; img.loading='lazy'; img.style.width='100%'; img.style.maxWidth='800px'; img.style.height='auto'; img.style.borderRadius='6px'; img.style.boxShadow='0 4px 10px rgba(0,0,0,.5)'; imageContainer.appendChild(img); });
}

async function loadDatabaseManga() {
    const chapterParam = urlParams.get('chapter');
    const api = `public_reader.php?manga=${dbMangaId}${chapterParam ? `&chapter=${encodeURIComponent(chapterParam)}` : ''}`;
    const response = await fetch(api);
    const result = await response.json();
    if (!response.ok || result.status !== 'success') throw new Error(result.message || 'Manga tidak ditemukan.');
    const selected = result.chapters.find(ch => Number(ch.id) === Number(result.selected_chapter));
    const chapterLabel = selected ? `Chapter ${selected.chapter_number}${selected.title ? ' - ' + selected.title : ''}` : 'Belum ada chapter';
    mangaTitle.textContent = `${result.manga.title} - ${chapterLabel}`;
    document.title = `${result.manga.title} - ${chapterLabel}`;
    saveHistory({ id: `db-${dbMangaId}`, title: result.manga.title, chapter: chapterLabel, cover: result.manga.cover });
    const oldSelect = document.getElementById('chapterPicker'); if (oldSelect) oldSelect.remove();
    if (result.chapters.length > 1) {
        const wrap=document.createElement('div'); wrap.style.cssText='width:min(800px,100%);display:flex;align-items:center;gap:10px;color:var(--text-main);';
        const label=document.createElement('label'); label.textContent='Pilih Chapter'; label.htmlFor='chapterPicker';
        const select=document.createElement('select'); select.id='chapterPicker'; select.style.cssText='padding:9px;background:var(--card-bg);color:var(--text-main);border:1px solid var(--border-color);border-radius:6px;';
        result.chapters.forEach(ch=>{const option=document.createElement('option');option.value=ch.id;option.textContent=`Chapter ${ch.chapter_number}${ch.title?' - '+ch.title:''}`;option.selected=Number(ch.id)===Number(result.selected_chapter);select.appendChild(option);});
        select.addEventListener('change',()=>{urlParams.set('chapter',select.value);location.search=urlParams.toString();});
        wrap.append(label,select); imageContainer.prepend(wrap);
    }
    renderPages(result.pages);
}

function loadLegacyManga() {
    const selected = legacyMangaData.find(item => item.id === mangaId);
    if (!selected) throw new Error('Data manga tidak tersedia atau ID salah.');
    const chapterLabel=selected.chapter;
    document.title=`${selected.title} - ${chapterLabel}`; mangaTitle.textContent=`${selected.title} - ${chapterLabel}`;
    saveHistory({...selected, id:selected.id, chapter:chapterLabel}); renderPages(selected.pages);
}

(async function initReader(){
    try { if (dbMangaId) await loadDatabaseManga(); else loadLegacyManga(); }
    catch(error){ mangaTitle.textContent='Manga Tidak Ditemukan'; const p=document.createElement('p');p.style.color='white';p.textContent=error.message;imageContainer.appendChild(p); }
})();
