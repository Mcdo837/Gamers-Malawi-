const STORAGE_KEY = 'gamer-malawi-content-v1';
const MEDIA_KEY = 'gamer-malawi-media-v1';
const ADMIN_AUTH_KEY = 'gamer-malawi-admin-auth';
const ADMIN_PASSWORD = 'prokid.4';
const FIREBASE_SYNC_ENABLED = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const firebaseConfig = {
    apiKey: 'AIzaSyDY6UE9TSCZ2m05oHmNKHk7oX2jyp4rpv0',
    authDomain: 'gamers-malawi.firebaseapp.com',
    databaseURL: 'https://gamers-malawi-default-rtdb.firebaseio.com/',
    projectId: 'gamers-malawi',
    storageBucket: 'gamers-malawi.firebasestorage.app',
    messagingSenderId: '1007279067833',
    appId: '1:1007279067833:web:09fc10568e5454c4e24168',
    measurementId: 'G-LPYRTQY3G0'
};

let firebaseApp = null;

function getFirebaseApp() {
    if (!window.firebase) {
        return null;
    }

    if (!firebaseApp) {
        firebaseApp = window.firebase.apps.length
            ? window.firebase.app()
            : window.firebase.initializeApp(firebaseConfig);
    }

    return firebaseApp;
}

getFirebaseApp();

function getSiteBasePath() {
    const pathname = window.location.pathname || '/';
    const segments = pathname.split('/').filter(Boolean);
    return segments.length ? `/${segments[0]}/` : '/';
}

function resolveAssetUrl(path) {
    if (!path) {
        return '';
    }

    if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('mailto:') || path.startsWith('javascript:')) {
        return path;
    }

    const normalizedPath = path.replace(/^\/+/, '').replace(/^\.\//, '');
    return `${getSiteBasePath()}${normalizedPath}`;
}

function normalizeSiteLinks() {
    document.querySelectorAll('a[href]').forEach((link) => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('mailto:') || /^(https?:)?\/\//i.test(href)) {
            return;
        }
        link.setAttribute('href', resolveAssetUrl(href));
    });

    document.querySelectorAll('img[src]').forEach((image) => {
        const src = image.getAttribute('src');
        if (!src || /^(https?:)?\/\//i.test(src) || src.startsWith('data:')) {
            return;
        }
        image.setAttribute('src', resolveAssetUrl(src));
    });
}

const starterData = {
    games: [
        {
            title: 'FIFA 25',
            description: 'Brand-new disc available for collection in Blantyre with a bonus controller cable.',
            price: 'K 35,000',
            location: 'Blantyre',
            image: 'images/0103_Holiday_Sale.png'
        },
        {
            title: 'God of War Ragnarök',
            description: 'Great condition. Pickup in Lilongwe after appointment confirmation.',
            price: 'K 42,000',
            location: 'Lilongwe',
            image: 'images/0109_Valorant.png'
        },
        {
            title: 'Gran Turismo 7',
            description: 'Perfect for racing fans and available for collection in Mzuzu.',
            price: 'K 28,000',
            location: 'Mzuzu',
            image: 'images/0127_HiFi_Rush.png'
        }
    ],
    tournaments: [
        {
            title: 'Friday Night Clash',
            description: 'An action-packed local tournament with prizes and live commentary.',
            date: '2026-08-07',
            location: 'Lilongwe',
            image: 'images/0114_Delta_Force.png'
        },
        {
            title: 'Street Fighter Showdown',
            description: 'Bring your best combo and show off in a friendly but serious bracket.',
            date: '2026-08-21',
            location: 'Blantyre',
            image: 'images/0302_Genshin_Impact.png'
        }
    ],
    updates: [
        {
            title: 'New e-sports lounge opens in Lilongwe',
            description: 'A new space is now hosting weekly tournaments and community scrims.',
            image: 'images/0127_Infinity_Nikki.png'
        },
        {
            title: 'Regional gaming expo announced',
            description: 'Malawi studios and local sellers will showcase titles and merch this season.',
            image: 'images/0103_Holiday_Sale.png'
        }
    ]
};

let appState = {
    content: null,
    media: []
};

function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function persistContent() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.content));
}

function persistMedia() {
    localStorage.setItem(MEDIA_KEY, JSON.stringify(appState.media));
}

function loadPersistedState() {
    const savedContent = localStorage.getItem(STORAGE_KEY);
    const savedMedia = localStorage.getItem(MEDIA_KEY);

    if (savedContent) {
        try {
            appState.content = JSON.parse(savedContent);
        } catch (error) {
            appState.content = starterData;
        }
    } else {
        appState.content = starterData;
    }

    if (savedMedia) {
        try {
            appState.media = JSON.parse(savedMedia);
        } catch (error) {
            appState.media = [];
        }
    }

    persistContent();
    persistMedia();
}

function initFirebaseSync() {
    if (!FIREBASE_SYNC_ENABLED) {
        return;
    }

    const app = getFirebaseApp();
    if (!app || !window.firebase?.database) {
        return;
    }

    try {
        const database = window.firebase.database(app);
        const ref = database.ref('content');
        ref.on('value', (snapshot) => {
            const remoteData = snapshot.val();
            if (remoteData) {
                appState.content = remoteData;
                persistContent();
                renderPage();
            }
        });
    } catch (error) {
        console.info('Firebase is not available yet. Using local storage fallback.', error);
    }
}

function renderPage() {
    const path = window.location.pathname.split('/').pop().toLowerCase();

    if (path === 'games.html' || path === 'tournaments.html' || path === 'updates.html' || path === 'admin.html' || path === 'media.html') {
        if (path === 'games.html') {
            renderGamesPage();
        } else if (path === 'tournaments.html') {
            renderTournamentsPage();
        } else if (path === 'updates.html') {
            renderUpdatesPage();
        } else if (path === 'admin.html') {
            renderAdminPage();
        } else if (path === 'media.html') {
            renderMediaPage();
        }
        return;
    }

    renderHomePage();
}

function renderHomePage() {
    const pulseList = document.getElementById('home-pulse');
    const featuredGrid = document.getElementById('featured-grid');
    const latestUpdates = document.getElementById('latest-updates');
    const featuredTournaments = document.getElementById('featured-tournaments');
    const gameShowcase = document.getElementById('game-showcase');

    if (!pulseList && !featuredGrid && !latestUpdates && !featuredTournaments && !gameShowcase) {
        return;
    }

    const allItems = [
        ...((appState.content?.updates || []).map((item) => ({ ...item, type: 'update' }))),
        ...((appState.content?.tournaments || []).map((item) => ({ ...item, type: 'tournament' }))),
        ...((appState.content?.games || []).map((item) => ({ ...item, type: 'game' })))
    ];

    const pulseItems = shuffle(allItems).slice(0, 4);
    pulseList.innerHTML = pulseItems.map((item) => `
        <li>
            <strong>${item.title}</strong>
            <span>${(item.description || '').slice(0, 90)}${(item.description || '').length > 90 ? '…' : ''}</span>
        </li>
    `).join('');

    const featuredItems = shuffle(allItems).slice(0, 6);
    featuredGrid.innerHTML = featuredItems.map((item) => cardMarkup(item)).join('');

    const updatesList = (appState.content?.updates || []).slice(0, 3);
    latestUpdates.innerHTML = updatesList.map((item) => `
        <div class="stack-item">
            <h3>${item.title}</h3>
            <p>${item.description}</p>
        </div>
    `).join('');

    const tournamentsList = (appState.content?.tournaments || []).slice(0, 3);
    featuredTournaments.innerHTML = tournamentsList.map((item) => `
        <div class="stack-item">
            <h3>${item.title}</h3>
            <p>${item.location} • ${item.date}</p>
        </div>
    `).join('');

    const gamesList = (appState.content?.games || []).slice(0, 4);
    gameShowcase.innerHTML = gamesList.map((item) => cardMarkup(item)).join('');
}

function renderGamesPage() {
    const list = document.getElementById('game-list');
    const input = document.getElementById('search-input');

    if (!list) {
        return;
    }

    const query = (input?.value || '').toLowerCase().trim();
    const games = (appState.content?.games || []).filter((item) => {
        const haystack = `${item.title} ${item.location} ${item.description}`.toLowerCase();
        return haystack.includes(query);
    });

    list.innerHTML = games.map((item) => cardMarkup(item)).join('');
}

function renderTournamentsPage() {
    const list = document.getElementById('tournament-list');
    if (!list) {
        return;
    }

    list.innerHTML = (appState.content?.tournaments || []).map((item) => cardMarkup(item)).join('');
}

function renderUpdatesPage() {
    const list = document.getElementById('updates-list');
    if (!list) {
        return;
    }

    list.innerHTML = (appState.content?.updates || []).map((item) => cardMarkup(item)).join('');
}

function resetAdminForm(form, status) {
    if (!form) {
        return;
    }

    form.reset();
    form.dataset.editingType = '';
    form.dataset.editingIndex = '';
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) {
        submitButton.textContent = 'Publish content';
    }

    if (status) {
        status.textContent = '';
    }
}

function populateAdminForm(form, entryType, entry, index) {
    if (!form || !entry) {
        return;
    }

    const entrySelect = form.querySelector('[name="entryType"]');
    if (entrySelect) {
        entrySelect.value = entryType;
    }

    form.querySelector('[name="title"]').value = entry.title || '';
    form.querySelector('[name="description"]').value = entry.description || '';
    form.querySelector('[name="image"]').value = entry.image || '';
    form.querySelector('[name="price"]').value = entry.price || '';
    form.querySelector('[name="location"]').value = entry.location || '';
    form.querySelector('[name="date"]').value = entry.date || '';
    form.dataset.editingType = entryType;
    form.dataset.editingIndex = String(index);

    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) {
        submitButton.textContent = 'Save changes';
    }
}

function renderAdminPage() {
    const form = document.getElementById('content-form');
    const preview = document.getElementById('preview-list');
    const status = document.getElementById('form-status');
    const resetButton = document.getElementById('reset-editor');

    if (!form || !preview) {
        return;
    }

    if (form.dataset.bound !== 'true') {
        form.dataset.bound = 'true';
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const formData = new FormData(form);
            const entryType = formData.get('entryType');
            const payload = {
                title: formData.get('title') || 'Untitled item',
                description: formData.get('description') || 'Fresh content is ready to go live.',
                image: formData.get('image') || 'images/0103_Holiday_Sale.png',
                price: formData.get('price') || '',
                location: formData.get('location') || '',
                date: formData.get('date') || '',
                createdAt: new Date().toISOString()
            };

            const nextContent = { ...(appState.content || starterData) };
            const editingType = form.dataset.editingType;
            const editingIndex = Number(form.dataset.editingIndex);

            if (editingType && Number.isInteger(editingIndex) && editingIndex >= 0) {
                const targetList = [...(nextContent[editingType + 's'] || [])];
                targetList[editingIndex] = { ...targetList[editingIndex], ...payload };
                nextContent[editingType + 's'] = targetList;
                appState.content = nextContent;
                persistContent();
                saveToFirebase();
                renderAdminPage();
                if (status) {
                    status.textContent = `${payload.title} was updated.`;
                }
            } else {
                nextContent[entryType + 's'] = [payload, ...(nextContent[entryType + 's'] || [])];
                appState.content = nextContent;
                persistContent();
                saveToFirebase();
                renderAdminPage();
                if (status) {
                    status.textContent = `${payload.title} was published.`;
                }
            }

            resetAdminForm(form, status);
        });
    }

    if (resetButton && resetButton.dataset.bound !== 'true') {
        resetButton.dataset.bound = 'true';
        resetButton.addEventListener('click', () => {
            resetAdminForm(form, status);
        });
    }

    if (preview.dataset.bound !== 'true') {
        preview.dataset.bound = 'true';
        preview.addEventListener('click', (event) => {
            const trigger = event.target.closest('button[data-action]');
            if (!trigger) {
                return;
            }

            const action = trigger.dataset.action;
            const entryType = trigger.dataset.type;
            const index = Number(trigger.dataset.index);

            if (action === 'edit') {
                const items = (appState.content?.[entryType + 's'] || []);
                const entry = items[index];
                if (entry) {
                    populateAdminForm(form, entryType, entry, index);
                    if (status) {
                        status.textContent = `Editing ${entry.title}`;
                    }
                }
                return;
            }

            if (action === 'delete') {
                const nextContent = { ...(appState.content || starterData) };
                const items = [...(nextContent[entryType + 's'] || [])];
                items.splice(index, 1);
                nextContent[entryType + 's'] = items;
                appState.content = nextContent;
                persistContent();
                saveToFirebase();
                renderAdminPage();
                if (status) {
                    status.textContent = 'Post removed.';
                }
            }
        });
    }

    const allEntries = [
        ...((appState.content?.games || []).map((item, index) => ({ ...item, type: 'game', index }))),
        ...((appState.content?.tournaments || []).map((item, index) => ({ ...item, type: 'tournament', index }))),
        ...((appState.content?.updates || []).map((item, index) => ({ ...item, type: 'update', index })))
    ];

    preview.innerHTML = allEntries.map((item) => `
        <div class="preview-item">
            <div class="preview-item-head">
                <h4>${item.title}</h4>
                <span class="status-chip">${item.type}</span>
            </div>
            <p>${item.description || 'No description provided.'}</p>
            <div class="preview-actions">
                <button type="button" data-action="edit" data-type="${item.type}" data-index="${item.index}">Edit</button>
                <button type="button" data-action="delete" data-type="${item.type}" data-index="${item.index}">Delete</button>
            </div>
        </div>
    `).join('');
}

function renderMediaPage() {
    const form = document.getElementById('media-form');
    const list = document.getElementById('media-list');
    const status = document.getElementById('media-status');

    if (!form || !list) {
        return;
    }

    if (form.dataset.bound !== 'true') {
        form.dataset.bound = 'true';
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const formData = new FormData(form);
            const url = formData.get('imageUrl');
            if (!url) {
                return;
            }
            appState.media = [{ url, addedAt: new Date().toISOString() }, ...appState.media];
            persistMedia();
            renderMediaPage();
            if (status) {
                status.textContent = 'Image added to your library.';
            }
        });
    }

    list.innerHTML = appState.media.map((item) => `
        <div class="preview-item">
            <img src="${resolveAssetUrl(item.url)}" alt="Uploaded media" style="height:120px; border-radius:12px; margin-bottom:8px;">
            <p>${item.url}</p>
        </div>
    `).join('');
}

function saveToFirebase() {
    if (!FIREBASE_SYNC_ENABLED) {
        return;
    }

    const app = getFirebaseApp();
    if (!app || !window.firebase?.database) {
        return;
    }

    try {
        window.firebase.database(app).ref('content').set(appState.content);
    } catch (error) {
        console.info('Unable to sync with Firebase right now. Local backup is still active.', error);
    }
}

function cardMarkup(item) {
    const image = resolveAssetUrl(item.image || 'images/0103_Holiday_Sale.png');
    const price = item.price ? `<div class="meta-row"><span>${item.price}</span></div>` : '';
    const footer = item.location || item.date ? `<div class="meta-row"><span>${item.location || item.date}</span></div>` : '';
    return `
        <article class="card">
            <img src="${image}" alt="${item.title}">
            <h3>${item.title}</h3>
            <p>${item.description}</p>
            ${price}${footer}
        </article>
    `;
}

function requireAdminAccess() {
    const path = window.location.pathname.split('/').pop().toLowerCase();
    if (path !== 'admin.html') {
        return true;
    }

    const hasAccess = sessionStorage.getItem(ADMIN_AUTH_KEY) === 'true' || localStorage.getItem(ADMIN_AUTH_KEY) === 'true';
    if (hasAccess) {
        return true;
    }

    const enteredPassword = window.prompt('Enter admin password');
    if (enteredPassword === ADMIN_PASSWORD) {
        sessionStorage.setItem(ADMIN_AUTH_KEY, 'true');
        return true;
    }

    window.location.href = 'index.html';
    return false;
}

window.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const header = document.querySelector('.site-header');

    if (menuToggle && header) {
        menuToggle.addEventListener('click', () => {
            const isOpen = header.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    normalizeSiteLinks();

    if (!requireAdminAccess()) {
        return;
    }

    loadPersistedState();
    initFirebaseSync();
    renderPage();

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', renderGamesPage);
    }
});
