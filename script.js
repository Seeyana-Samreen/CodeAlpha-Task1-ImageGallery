const state = {
    currentImageIndex: 0,
    activeFilter: 'all',
    searchQuery: '',
    theme: localStorage.getItem('lumen-theme') || 'light',
    touchStartX: 0,
    touchStartY: 0
};

const images = [
    { src: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=900&h=900&auto=format&fit=crop', title: 'Misty Mountain', category: 'nature' },
    { src: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=900&h=900&auto=format&fit=crop', title: 'City at Dusk', category: 'city' },
    { src: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=900&h=900&auto=format&fit=crop', title: 'Quiet Fox', category: 'animals' },
    { src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&h=900&auto=format&fit=crop', title: 'Workspace View', category: 'technology' },
    { src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&h=900&auto=format&fit=crop', title: 'Forest Lake', category: 'nature' },
    { src: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900&h=900&auto=format&fit=crop', title: 'City Lines', category: 'city' },
    { src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900&h=900&auto=format&fit=crop', title: 'Wild Gazelle', category: 'animals' },
    { src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&h=900&auto=format&fit=crop', title: 'Tech Detail', category: 'technology' },
    { src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900&h=900&auto=format&fit=crop', title: 'Ocean Pines', category: 'nature' },
    { src: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=900&h=900&auto=format&fit=crop', title: 'Urban Rhythm', category: 'city' },
    { src: 'https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?w=900&h=900&auto=format&fit=crop', title: 'Soft Leopard', category: 'animals' },
    { src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&h=900&auto=format&fit=crop&sat=-10', title: 'Digital Workspace', category: 'technology' }
];

const DOM = {
    root: document.documentElement,
    galleryGrid: document.getElementById('galleryGrid'),
    emptyState: document.getElementById('emptyState'),
    filterButtons: document.querySelectorAll('.filter-btn'),
    searchInput: document.getElementById('searchInput'),
    themeToggle: document.getElementById('themeToggle'),
    lightbox: document.getElementById('lightbox'),
    lightboxOverlay: document.getElementById('lightboxOverlay'),
    lightboxImage: document.getElementById('lightboxImage'),
    lightboxTitle: document.getElementById('lightboxTitle'),
    lightboxCategory: document.getElementById('lightboxCategory'),
    closeLightbox: document.getElementById('closeLightbox'),
    prevImage: document.getElementById('prevImage'),
    nextImage: document.getElementById('nextImage')
};

function initApp() {
    applyTheme(state.theme);
    bindEvents();
    renderGallery();
    updateFilterUI();
}

function bindEvents() {
    DOM.themeToggle.addEventListener('click', toggleTheme);
    DOM.searchInput.addEventListener('input', debounce(handleSearch, 250));

    DOM.filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            state.activeFilter = button.dataset.filter;
            updateFilterUI();
            renderGallery();
        });
    });

    DOM.closeLightbox.addEventListener('click', closeLightbox);
    DOM.prevImage.addEventListener('click', prevImage);
    DOM.nextImage.addEventListener('click', nextImage);
    DOM.lightboxOverlay.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', handleKeydown);
    DOM.lightbox.addEventListener('touchstart', handleTouchStart, false);
    DOM.lightbox.addEventListener('touchend', handleTouchEnd, false);
}

function applyTheme(theme) {
    DOM.root.setAttribute('data-theme', theme);
    state.theme = theme;
    localStorage.setItem('lumen-theme', theme);
}

function toggleTheme() {
    const nextTheme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
}

function getFilteredImages() {
    const filteredByCategory = state.activeFilter === 'all'
        ? images
        : images.filter(item => item.category === state.activeFilter);

    const normalizedQuery = state.searchQuery.trim().toLowerCase();

    return normalizedQuery
        ? filteredByCategory.filter(item => item.title.toLowerCase().includes(normalizedQuery))
        : filteredByCategory;
}

function renderGallery() {
    const visibleImages = getFilteredImages();
    DOM.galleryGrid.innerHTML = '';

    if (!visibleImages.length) {
        DOM.emptyState.hidden = false;
        return;
    }

    DOM.emptyState.hidden = true;

    visibleImages.forEach((image, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'gallery-card';
        card.innerHTML = `
            <img src="${image.src}" alt="${image.title}" class="gallery-card-image" loading="lazy">
            <div class="gallery-card-content">
                <span class="gallery-card-badge">${capitalize(image.category)}</span>
                <h3 class="gallery-card-title">${image.title}</h3>
            </div>
        `;

        card.addEventListener('click', () => openLightbox(index));
        DOM.galleryGrid.appendChild(card);
    });
}

function openLightbox(index) {
    const visibleImages = getFilteredImages();
    state.currentImageIndex = index;
    const activeImage = visibleImages[state.currentImageIndex];

    DOM.lightboxImage.src = activeImage.src;
    DOM.lightboxImage.alt = activeImage.title;
    DOM.lightboxTitle.textContent = activeImage.title;
    DOM.lightboxCategory.textContent = capitalize(activeImage.category);
    DOM.lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    DOM.lightbox.hidden = true;
    document.body.style.overflow = '';
}

function nextImage() {
    const visibleImages = getFilteredImages();
    state.currentImageIndex = (state.currentImageIndex + 1) % visibleImages.length;
    openLightbox(state.currentImageIndex);
}

function prevImage() {
    const visibleImages = getFilteredImages();
    state.currentImageIndex = (state.currentImageIndex - 1 + visibleImages.length) % visibleImages.length;
    openLightbox(state.currentImageIndex);
}

function handleSearch(event) {
    state.searchQuery = event.target.value;
    renderGallery();
}

function updateFilterUI() {
    DOM.filterButtons.forEach(button => {
        button.classList.toggle('active', button.dataset.filter === state.activeFilter);
    });
}

function handleKeydown(event) {
    if (DOM.lightbox.hidden) return;

    if (event.key === 'ArrowRight') {
        nextImage();
    }

    if (event.key === 'ArrowLeft') {
        prevImage();
    }

    if (event.key === 'Escape') {
        closeLightbox();
    }
}

function handleTouchStart(event) {
    state.touchStartX = event.touches[0].clientX;
    state.touchStartY = event.touches[0].clientY;
}

function handleTouchEnd(event) {
    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    const diffX = state.touchStartX - touchEndX;
    const diffY = state.touchStartY - touchEndY;

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
        if (diffX > 0) {
            nextImage();
        } else {
            prevImage();
        }
    }
}

function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

document.addEventListener('DOMContentLoaded', initApp);
