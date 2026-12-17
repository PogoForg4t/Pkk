const mangaForm = document.getElementById('mangaForm');
const chapterForm = document.getElementById('chapterForm');
const adminForm = document.getElementById('adminForm');
const mangaList = document.getElementById('mangaList');
const chapterMangaSelect = document.getElementById('chapterMangaSelect');

async function postForm(url, form) {
    const data = new FormData(form);
    const pageFiles = data.getAll('pages[]').filter(file => file instanceof File && file.name);
    if (pageFiles.length) { data.delete('pages[]'); pageFiles.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })).forEach(file => data.append('pages[]', file)); }
    const response = await fetch(url, { method: 'POST', body: data, credentials: 'same-origin' });
    const result = await response.json();
    if (!response.ok || result.status !== 'success') throw new Error(result.message || 'Permintaan gagal.');
    return result;
}
function showMessage(id, message, isError = false) {
    const el = document.getElementById(id); el.textContent = message; el.style.color = isError ? '#fda4af' : '#7dd3a7';
}

async function loadManga() {
    const response = await fetch('list_manga.php', { credentials: 'same-origin' });
    const result = await response.json();
    if (!response.ok || result.status !== 'success') throw new Error(result.message || 'Gagal memuat manga.');
    mangaList.innerHTML = '';
    chapterMangaSelect.innerHTML = '<option value="">Pilih manga</option>';
    if (!result.data.length) mangaList.innerHTML = '<p>Belum ada manga yang diunggah dari dashboard.</p>';
    result.data.forEach(manga => {
        const option = document.createElement('option'); option.value = manga.id; option.textContent = manga.title; chapterMangaSelect.appendChild(option);
        const row = document.createElement('div'); row.className = 'manga-row';
        const img = document.createElement('img'); img.src = '../' + manga.cover; img.alt = '';
        const info = document.createElement('div'); info.className = 'manga-row-info';
        const title = document.createElement('strong'); title.textContent = manga.title;
        const meta = document.createElement('small'); meta.textContent = `${manga.genre} · ${manga.chapters} chapter`;
        info.append(title, meta);
        const del = document.createElement('button'); del.className = 'delete-manga'; del.textContent = 'Hapus';
        del.addEventListener('click', async () => {
            if (!confirm(`Hapus manga "${manga.title}" dan semua chapternya?`)) return;
            const data = new FormData(); data.append('id', manga.id);
            const res = await fetch('delete_manga.php', { method: 'POST', body: data, credentials: 'same-origin' });
            const json = await res.json(); alert(json.message); if (json.status === 'success') loadManga();
        });
        row.append(img, info, del); mangaList.appendChild(row);
    });
}

mangaForm.addEventListener('submit', async e => {
    e.preventDefault(); const button = mangaForm.querySelector('button'); button.disabled = true; button.textContent = 'Mengunggah...';
    try { const result = await postForm('save_manga.php', mangaForm); showMessage('mangaMessage', `${result.message} (${result.pages} halaman).`); mangaForm.reset(); await loadManga(); }
    catch (error) { showMessage('mangaMessage', error.message, true); }
    finally { button.disabled = false; button.innerHTML = '<i class="fa-solid fa-upload"></i> Upload Manga'; }
});
chapterForm.addEventListener('submit', async e => {
    e.preventDefault(); const button = chapterForm.querySelector('button'); button.disabled = true; button.textContent = 'Mengunggah...';
    try { const result = await postForm('add_chapter.php', chapterForm); showMessage('chapterMessage', result.message); chapterForm.reset(); await loadManga(); }
    catch (error) { showMessage('chapterMessage', error.message, true); }
    finally { button.disabled = false; button.innerHTML = '<i class="fa-solid fa-plus"></i> Tambah Chapter'; }
});
adminForm.addEventListener('submit', async e => {
    e.preventDefault();
    try { const result = await postForm('create_admin.php', adminForm); showMessage('adminMessage', result.message); adminForm.reset(); }
    catch (error) { showMessage('adminMessage', error.message, true); }
});
document.getElementById('refreshManga').addEventListener('click', () => loadManga().catch(e => alert(e.message)));
document.getElementById('adminLogout').addEventListener('click', async () => { await fetch('../logout.php', { method: 'POST', credentials: 'same-origin' }); location.href = '../index.html'; });
loadManga().catch(error => { mangaList.textContent = error.message; });
