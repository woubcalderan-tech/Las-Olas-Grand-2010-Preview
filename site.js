(() => {
  const lightbox = document.querySelector('dialog#lb');
  if (!lightbox || !document.querySelector('a.zoom') || typeof lightbox.showModal !== 'function') return;

  const image = lightbox.querySelector('img');
  const caption = lightbox.querySelector('figcaption');
  const closeButton = lightbox.querySelector('.x');
  const previousButton = lightbox.querySelector('.prev');
  const nextButton = lightbox.querySelector('.next');
  const roomViewer = lightbox.classList.contains('room-viewer');
  const captionText = caption.querySelector('.room-viewer-caption') || caption;
  const note = caption.querySelector('.room-viewer-note');
  const count = caption.querySelector('.room-viewer-count');
  let thumbnails = [];
  let currentIndex = 0;
  let opener;
  let scrollPosition;

  function showPhoto(index) {
    currentIndex = (index + thumbnails.length) % thumbnails.length;
    const photo = thumbnails[currentIndex];
    image.src = photo.href;
    image.alt = photo.querySelector('img')?.alt || photo.dataset.cap;
    captionText.textContent = photo.dataset.cap;
    if (note) note.textContent = photo.dataset.photoNote || '';
    if (count) count.textContent = `${currentIndex + 1} / ${thumbnails.length}`;
  }

  document.addEventListener('click', event => {
    const thumbnail = event.target.closest('a.zoom');
    if (!thumbnail || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey) return;

    const room = thumbnail.closest('.room-card');
    thumbnails = [...(room || document).querySelectorAll('a.zoom')];
    event.preventDefault();
    opener = thumbnail;
    if (roomViewer) scrollPosition = window.scrollY;
    showPhoto(thumbnails.indexOf(thumbnail));
    lightbox.showModal();
  });

  closeButton.addEventListener('click', () => lightbox.close());
  previousButton.addEventListener('click', () => showPhoto(currentIndex - 1));
  nextButton.addEventListener('click', () => showPhoto(currentIndex + 1));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    if (lightbox.open) return;
    if (roomViewer && window.scrollY !== scrollPosition) {
      window.scrollTo({ top: scrollPosition, behavior: 'instant' });
    }
    opener?.focus({ preventScroll: true });
    opener = undefined;
  });

  if (roomViewer) {
    const photoArea = lightbox.querySelector('figure');
    let start;
    photoArea.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : undefined;
    }, { passive: true });
    photoArea.addEventListener('touchmove', event => {
      if (!start || event.touches.length !== 1) return;
      const touch = event.touches[0];
      if (Math.abs(touch.clientX - start.clientX) > Math.abs(touch.clientY - start.clientY) + 10) {
        event.preventDefault();
      }
    }, { passive: false });
    photoArea.addEventListener('touchcancel', () => { start = undefined; });
    photoArea.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = undefined;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        showPhoto(currentIndex + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  lightbox.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }

    if (event.key === 'Tab') {
      const boundary = event.shiftKey ? closeButton : nextButton;
      if (document.activeElement !== boundary) return;
      event.preventDefault();
      (event.shiftKey ? nextButton : closeButton).focus();
    }
  });
})();
