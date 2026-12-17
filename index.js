
const mangaData = [
    {
        id: 1,
        title: "One Piece",
        chapter: "Chapter 1",
        genre: "Action, Adventure, Fantasy",
        cover: "assets/manga/one-piece/cover.jpg",
        pages: Array.from({ length: 51 }, (_, i) => `assets/manga/one-piece/ch-1/1 (${i + 1}).jpg`)
    },
//    {
      //  id: 2,
       // title: "Seitokai ni mo Ana wa Aru",
      //  chapter: "Chapter 1",
       // genre: "Comedy, Romance, School",
      //  cover: "assets/manga/seitokai-ni-mo-ana-wa-aru/cover.webp",
      //  pages: Array.from({ length: 16 }, (_, i) => `assets/manga/seitokai-ni-mo-ana-wa-aru/ch-1/1 (${i + 1}).jpg`)
    //},
    {
        id: 2,
        title: "Ruri Dragon",
        chapter: "Chapter 1",
        genre: "Fantasy, Comedy, Slice Of Life",
        cover: "assets/manga/Ruri-Dragon/cover.jpg",
        pages: Array.from({ length: 46 }, (_, i) => `assets/manga/Ruri-Dragon/ch-1/1 (${i + 1}).jpg`)
    },
    {
        id: 3,
        title: "One Punch Man",
        chapter: "Chapter 1",
        genre: "Action, Comedy, Superhero",
        cover: "assets/manga/one-punch-man/cover.jpg",
        pages: Array.from({ length: 18 }, (_, i) => `assets/manga/one-punch-man/ch-1/1 (${i + 1}).png`)
    },
    {
        id: 4,
        title: "Dragon Ball",
        chapter: "Chapter 1",
        genre: "Action, Adventure, Martial arts, Fantasy",
        cover: "assets/manga/Dragon-ball/cover.webp",
        pages: Array.from({ length: 17 }, (_, i) => `assets/manga/Dragon-ball/ch-1/1 (${i + 1}).jpg`)
    },
     {
        id: 5,
        title: "I Dont Want To Play Matchmaker",
        chapter: "Chapter 1",
        genre: "Romance, Comedy, School Life",
        cover: "assets/manga/I-Dont-Want-to-Play-Matchmaker/cover.jpg",
        pages: Array.from({ length: 14 }, (_, i) => `assets/manga/I-Dont-Want-to-Play-Matchmaker/ch-1/1 (${i + 1}).jpg`)
    },
    {
        id: 6,
        title: "Backstabbed in a Backwater Dungeon",
        chapter: "Chapter 1",
        genre: "Action, Fantasy",
        cover: "assets/manga/Backstabbed-in-a-Backwater-Dungeon/cover.jpg",
        pages: Array.from({ length: 74 }, (_, i) => `assets/manga/Backstabbed-in-a-Backwater-Dungeon/ch-1/1 (${i + 1}).jpg`)
    },
     {
        id: 7,
        title: "Sakamoto Days",
        chapter: "Chapter 1",
        genre: "Action, Comedy, Shounen",
        cover: "assets/manga/Sakamoto-Days/cover.webp",
        pages: Array.from({ length: 52 }, (_, i) => `assets/manga/Sakamoto-Days/ch-1/1 (${i + 1}).jpg`)
    },
     {
        id: 8,
        title: "Black Clover",
        chapter: "Chapter 1",
        genre: "Action, Fantasy",
        cover: "assets/manga/Black-Clover/cover.jpg",
        pages: Array.from({ length: 51 }, (_, i) => `assets/manga/Black-Clover/ch-1/1 (${i + 1}).jpg`)
    },
        {
        id: 9,
        title: "Seitokai ni mo Ana wa Aru",
        chapter: "Chapter 1",
        genre: "Comedy, Romance, School",
        cover: "assets/manga/seitokai-ni-mo-ana-wa-aru/cover.webp",
        pages: Array.from({ length: 16 }, (_, i) => `assets/manga/seitokai-ni-mo-ana-wa-aru/ch-1/1 (${i + 1}).jpg`)
    }
];


let uploadedMangaData = [];
let currentUserRole = "guest";
function getAllManga() { return uploadedMangaData.length > 0 ? uploadedMangaData : mangaData; }
function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

async function loadUploadedManga() {
    try {
        const response = await fetch("public_manga.php", { credentials: "same-origin" });
        const result = await response.json();
        if (result.status === "success") uploadedMangaData = result.data || [];
    } catch (error) { console.warn("Manga database belum dapat dimuat:", error); }
}


const mangaGrid = document.getElementById("mangaGrid");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const themeToggle = document.getElementById("themeToggle");


const navHome = document.getElementById("navHome");
const navBookmark = document.getElementById("navBookmark");
const navHistory = document.getElementById("navHistory");


const loginModal = document.getElementById("loginModal");
const registerModal = document.getElementById("registerModal");
const loginBtn = document.getElementById("loginBtn");

const closeLogin = document.getElementById("closeLogin");
const closeRegister = document.getElementById("closeRegister");
const toRegister = document.getElementById("toRegister");
const toLogin = document.getElementById("toLogin");


let currentView = "home"; 
let selectedGenre = "All";


function getBookmarks() {
    return JSON.parse(localStorage.getItem("mangaBookmarks")) || [];
}

window.toggleBookmark = function(e, mangaId) {
    e.stopPropagation(); 
    
    let bookmarks = getBookmarks();
    if (bookmarks.includes(mangaId)) {
        bookmarks = bookmarks.filter(id => id !== mangaId);
    } else {
        bookmarks.push(mangaId);
    }
    
    localStorage.setItem("mangaBookmarks", JSON.stringify(bookmarks));
    
   
    if (currentView === "bookmark") {
        renderBookmarkView();
    } else {
        renderManga(getAllManga());
    }
};

function getHistory() {
    return JSON.parse(localStorage.getItem("mangaHistory")) || [];
}

function renderHistoryView() {
    const history = getHistory();
    mangaGrid.innerHTML = "";

    if (history.length === 0) {
        mangaGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 40px 0;">
                <i class="fa-solid fa-clock-rotate-left" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>Belum ada riwayat manga yang dibaca.</p>
            </div>`;
        return;
    }

  
    const clearBtnContainer = document.createElement("div");
    clearBtnContainer.style.gridColumn = "1 / -1";
    clearBtnContainer.style.display = "flex";
    clearBtnContainer.style.justifyContent = "space-between";
    clearBtnContainer.style.alignItems = "center";
    clearBtnContainer.style.marginBottom = "10px";
    clearBtnContainer.innerHTML = `
        <h3 style="color: #ffffff; margin: 0;">Riwayat Terakhir Dibaca</h3>
        <button onclick="clearAllHistory()" style="background: #ef4444; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.85rem;">
            <i class="fa-solid fa-trash"></i> Bersihkan Riwayat
        </button>
    `;
    mangaGrid.appendChild(clearBtnContainer);

    // Render Kartu Manga Riwayat
    history.forEach(item => {
        const card = document.createElement("div");
        card.className = "manga-card";
        card.innerHTML = `
            <img src="${item.cover}" alt="${item.title}">
            <div class="manga-info">
                <h4>${item.title}</h4>
                <p style="color: #38bdf8; font-weight: bold;">${item.chapter}</p>
                <p style="font-size: 0.75rem; color: #94a3b8; margin-top: 4px;">
                    <i class="fa-regular fa-clock"></i> Dibaca: ${item.readAt}
                </p>
            </div>
        `;

        card.addEventListener("click", () => {
            window.location.href = String(item.id).startsWith("db-") ? `reader.html?db=${String(item.id).replace("db-", "")}` : `reader.html?id=${item.id}`;
        });

        mangaGrid.appendChild(card);
    });
}

window.clearAllHistory = function() {
    if (confirm("Apakah kamu yakin ingin menghapus semua riwayat baca?")) {
        localStorage.removeItem("mangaHistory");
        renderHistoryView();
    }
};


window.filterByGenre = function(genre) {
    selectedGenre = genre;

   
    const buttons = document.querySelectorAll(".btn-genre");
    buttons.forEach(btn => {
        if (btn.textContent.trim() === genre || (genre === "All" && btn.textContent.trim() === "Semua")) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });

   
    let sourceData = getAllManga();
    if (currentView === "bookmark") {
        const bookmarks = getBookmarks();
        sourceData = getAllManga().filter(manga => bookmarks.includes(manga.id));
    } else if (currentView === "history") {
        renderHistoryView();
        return;
    }

    if (genre === "All") {
        renderManga(sourceData);
    } else {
        const filtered = sourceData.filter(manga => 
            manga.genre && manga.genre.toLowerCase().includes(genre.toLowerCase())
        );
        renderManga(filtered);
    }
};


function renderManga(items) {
    mangaGrid.innerHTML = "";
    if (items.length === 0) {
        mangaGrid.innerHTML = "<p style='grid-column: 1/-1; text-align: center; color: var(--text-muted);'>Manga tidak ditemukan...</p>";
        return;
    }
    
    const bookmarks = getBookmarks();

    items.forEach(item => {
        const isBookmarked = bookmarks.includes(item.id);
        const card = document.createElement("div");
        card.className = "manga-card";
        
        card.innerHTML = `
            <img src="${escapeHtml(item.cover)}" alt="${escapeHtml(item.title)}">
            <div class="manga-info">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                    <h4 style="margin: 0; font-size: 1rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(item.title)}</h4>
                    <button type="button" class="bookmark-toggle" style="background: transparent; border: none; color: ${isBookmarked ? '#ff4757' : '#a0a0a0'}; cursor: pointer; font-size: 1.1rem; padding: 2px;">
                        <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
                    </button>
                </div>
                <p style="margin-top: 4px;">${escapeHtml(item.chapter)}</p>
                <p class="manga-genre" style="font-size: 0.8rem; color: #a0a0a0; margin-top: 2px;">${escapeHtml(item.genre || 'General')}</p>
            </div>
        `;
        card.querySelector('.bookmark-toggle').addEventListener('click', e => window.toggleBookmark(e, item.id));
        
        card.addEventListener("click", () => {
            window.location.href = String(item.id).startsWith("db-") ? `reader.html?db=${String(item.id).replace("db-", "")}` : `reader.html?id=${item.id}`;
        });
        
        mangaGrid.appendChild(card);
    });
}

function renderBookmarkView() {
    const bookmarks = getBookmarks();
    const bookmarkedManga = getAllManga().filter(manga => bookmarks.includes(manga.id));
    
    mangaGrid.innerHTML = "";
    if (bookmarkedManga.length === 0) {
        mangaGrid.innerHTML = "<p style='grid-column: 1/-1; text-align: center; color: var(--text-muted);'>Belum ada manga yang kamu simpan di Bookmark.</p>";
        return;
    }
    
    renderManga(bookmarkedManga);
}

if (navHome) {
    navHome.addEventListener("click", (e) => {
        e.preventDefault();
        currentView = "home";
        navHome.classList.add("active");
        if (navBookmark) navBookmark.classList.remove("active");
        if (navHistory) navHistory.classList.remove("active");
        filterByGenre("All");
    });
}

if (navBookmark) {
    navBookmark.addEventListener("click", (e) => {
        e.preventDefault();
        currentView = "bookmark";
        navBookmark.classList.add("active");
        if (navHome) navHome.classList.remove("active");
        if (navHistory) navHistory.classList.remove("active");
        filterByGenre("All");
    });
}

if (navHistory) {
    navHistory.addEventListener("click", (e) => {
        e.preventDefault();
        currentView = "history";
        navHistory.classList.add("active");
        if (navHome) navHome.classList.remove("active");
        if (navBookmark) navBookmark.classList.remove("active");
        renderHistoryView();
    });
}


function handleSearch() {
    const keyword = searchInput.value.toLowerCase();
    const filtered = getAllManga().filter(manga => 
        manga.title.toLowerCase().includes(keyword)
    );
    renderManga(filtered);
}

if (searchInput) searchInput.addEventListener("keyup", handleSearch);
if (searchBtn) searchBtn.addEventListener("click", handleSearch);


if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("light-theme");
        const icon = themeToggle.querySelector("i");
        if (document.body.classList.contains("light-theme")) {
            icon.className = "fa-solid fa-sun";
        } else {
            icon.className = "fa-solid fa-moon";
        }
    });
}




if (closeLogin) closeLogin.addEventListener("click", () => loginModal.style.display = "none");
if (closeRegister) closeRegister.addEventListener("click", () => registerModal.style.display = "none");

if (toRegister) {
    toRegister.addEventListener("click", (e) => {
        e.preventDefault();
        loginModal.style.display = "none";
        registerModal.style.display = "block";
    });
}

if (toLogin) {
    toLogin.addEventListener("click", (e) => {
        e.preventDefault();
        registerModal.style.display = "none";
        loginModal.style.display = "block";
    });
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async function(e) {
        e.preventDefault();
        const formData = new FormData(this);

        try {
            const response = await fetch("register.php", {
                method: "POST",
                body: formData
            });
            const result = await response.json();

            alert(result.message);
            if (result.status === "success") {
                registerModal.style.display = "none";
                loginModal.style.display = "block";
                this.reset();
            }
        } catch (error) {
            alert("Terjadi kesalahan koneksi saat registrasi.");
        }
    });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async function(e) {
        e.preventDefault();
        const formData = new FormData(this);

        try {
            const response = await fetch("login.php", {
                method: "POST",
                body: formData
            });
            const result = await response.json();

            alert(result.message);
            if (result.status === "success") {
                updateUserUI(result.username, result.role);
                loginModal.style.display = "none";
                this.reset();
            }
        } catch (error) {
            alert("Terjadi kesalahan koneksi saat login.");
        }
    });
}

function updateUserUI(username, role = "member") {
    currentUserRole = username ? role : "guest";
    if (!loginBtn) return;
    loginBtn.innerHTML = username ? `<i class="fa-solid fa-user"></i> ${username}` : "Login / Daftar";
    loginBtn.onclick = username ? handleLogout : () => { loginModal.style.display = "block"; };
    let adminLink = document.getElementById("adminDashboardLink");
    if (currentUserRole === "admin") {
        if (!adminLink) {
            adminLink = document.createElement("a");
            adminLink.id = "adminDashboardLink";
            adminLink.className = "nav-link";
            adminLink.href = "admin/index.php";
            adminLink.innerHTML = '<i class="fa-solid fa-shield-halved"></i> Admin';
            document.querySelector(".nav-menu")?.appendChild(adminLink);
        }
    } else if (adminLink) adminLink.remove();
}

async function handleLogout() {
    if (!confirm("Apakah kamu yakin ingin logout?")) return;
    try {
        await fetch("logout.php", { method: "POST", credentials: "same-origin" });
        updateUserUI(null);
        alert("Kamu telah logout.");
    } catch (error) { alert("Logout gagal. Coba lagi."); }
}

async function initializePage() {
    await loadUploadedManga();
    renderManga(getAllManga());
    try {
        const response = await fetch("auth_me.php", { credentials: "same-origin" });
        const result = await response.json();
        if (result.logged_in && result.user) updateUserUI(result.user.username, result.user.role);
        else updateUserUI(null);
    } catch (error) { updateUserUI(null); }
}

document.addEventListener("DOMContentLoaded", initializePage);
