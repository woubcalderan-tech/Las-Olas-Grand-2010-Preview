(() => {
  const collection = document.querySelector('[data-room-collection]');
  if (!collection) return;

  // Match the homepage footer's viewport units while the lightbox retains its scrollbar gutter.
  function syncFooterViewportUnit() {
    document.documentElement.style.setProperty('--closing-viewport-unit', window.innerWidth / 100 + 'px');
  }
  syncFooterViewportUnit();
  window.addEventListener('resize', syncFooterViewportUnit);

  const spanish = document.documentElement.lang === 'es';
  const rooms = new Map([...collection.querySelectorAll('.room-card')].map(card => {
    const gallery = card.querySelector('.room-gallery');
    const toggle = card.querySelector('.room-toggle');
    return [card, {
      card, gallery, toggle,
      label: toggle.firstElementChild,
      cover: card.querySelector('.room-cover'),
      grid: gallery.querySelector('.room-gallery-grid'),
      template: card.querySelector('template')
    }];
  }));
  let activeRoom;

  function setExpanded(room, expanded) {
    const { card, gallery, toggle, label, cover, grid, template } = room;
    if (expanded && template.isConnected) {
      grid.append(template.content.cloneNode(true));
      template.remove();
    }
    card.classList.toggle('room-open', expanded);
    gallery.inert = !expanded;
    toggle.setAttribute('aria-expanded', expanded);
    label.textContent = expanded ? toggle.dataset.closeLabel : toggle.dataset.openLabel;

    cover.setAttribute('aria-label', (expanded
      ? (spanish ? 'Ver foto a pantalla completa' : 'View photo fullscreen')
      : toggle.dataset.openLabel) + ': ' + cover.querySelector('img').alt);
    if (expanded) {
      cover.removeAttribute('role');
      cover.removeAttribute('aria-expanded');
      cover.removeAttribute('aria-controls');
    } else {
      cover.setAttribute('role', 'button');
      cover.setAttribute('aria-expanded', 'false');
      cover.setAttribute('aria-controls', gallery.id);
    }
  }

  for (const room of rooms.values()) setExpanded(room, false);

  function toggleRoom(room) {
    if (activeRoom === room) {
      setExpanded(room, false);
      activeRoom = undefined;
      return;
    }

    if (activeRoom) {
      const previous = activeRoom;
      const previousIsAbove = Boolean(previous.card.compareDocumentPosition(room.card) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (previousIsAbove) {
        // Close and compensate in the same frame so the selected card stays under the pointer.
        const top = room.card.getBoundingClientRect().top;
        previous.card.classList.add('room-gallery-snap');
        setExpanded(previous, false);
        const offset = room.card.getBoundingClientRect().top - top;
        window.scrollBy({ top: offset, behavior: 'instant' });
        previous.card.classList.remove('room-gallery-snap');
      } else {
        setExpanded(previous, false);
      }
    }

    activeRoom = room;
    setExpanded(room, true);
  }

  collection.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey) return;
    const trigger = event.target.closest('.room-intro, .room-cover, .room-toggle');
    if (!trigger) return;
    const room = rooms.get(trigger.closest('.room-card'));
    if (trigger === room.cover && activeRoom === room) return;

    event.preventDefault();
    toggleRoom(room);
  });

  collection.addEventListener('keydown', event => {
    if (event.key !== ' ' || !event.target.matches('.room-cover[role="button"]')) return;
    event.preventDefault();
    if (!event.repeat) event.target.click();
  });
})();
