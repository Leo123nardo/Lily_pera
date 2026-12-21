(() => {
  // La selección se actualiza a partir de las imágenes de estas secciones.
  const photoPages = [
    'nuevo.html', 'Desde que te conocí.html', 'Qué significas para mi.html',
    'Leo.html', 'CartaLily.html', 'Cumpleaños.html',
    'Collage L y L.html', 'MiGraduacion.html'
  ];
  const pairCount = 12;
  // Capturas de juegos del collage de Lily y Leo.
  const excludedPhoto = /\/assets\/(?:r[1-9]|U[1-5]|Perro)\.jpeg$/;
  const board = document.getElementById('game-board');
  const movesLabel = document.getElementById('game-moves');
  const timeLabel = document.getElementById('game-time');
  const pairsLabel = document.getElementById('game-pairs');
  const status = document.getElementById('game-status');
  const surprise = document.getElementById('game-surprise');
  const restart = document.getElementById('game-restart');
  let photoPool = null, lastSelection = '';
  let first, locked, moves, pairs, startedAt, timer, pending;

  async function loadPhotos() {
    const pages = await Promise.all(photoPages.map(async page => {
      const response = await fetch(page, { cache: 'no-cache' });
      if (!response.ok) throw new Error('No se pudo cargar una sección.');
      return { html: await response.text(), url: response.url };
    }));
    const found = new Map();
    for (const page of pages) {
      const documentPage = new DOMParser().parseFromString(page.html, 'text/html');
      for (const image of documentPage.querySelectorAll('img[src]')) {
        const url = new URL(image.getAttribute('src'), page.url);
        if (excludedPhoto.test(url.pathname)) continue;
        const src = url.href;
        const left = image.classList.contains('album-rotada-izquierda') || image.closest('.oriented-photo.turn-left');
        const right = image.classList.contains('album-rotada-derecha') || image.closest('.oriented-photo.turn-right, .letter-photo-horizontal');
        const orientation = left ? 'left' : right ? 'right' : '';
        if (!found.has(src) || orientation) found.set(src, { src, orientation });
      }
    }
    const pool = Array.from(found.values());
    if (pool.length < pairCount) throw new Error('No hay suficientes fotos para jugar.');
    return pool;
  }

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function updateTime() {
    const seconds = Math.floor((Date.now() - startedAt) / 1000);
    timeLabel.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  async function startGame() {
    clearInterval(timer);
    clearTimeout(pending);
    if (surprise.open) surprise.close();
    first = null; locked = false; moves = 0; pairs = 0; startedAt = null;
    movesLabel.textContent = '0'; timeLabel.textContent = '00:00';
    pairsLabel.textContent = `0 / ${pairCount}`;
    board.replaceChildren();
    restart.disabled = true;
    status.textContent = 'Cargando fotos…';
    try {
      if (!photoPool) photoPool = await loadPhotos();
    } catch (error) {
      status.textContent = 'No se pudieron cargar las fotos. Inténtalo de nuevo.';
      restart.disabled = false;
      return;
    }
    const shuffled = shuffle(photoPool);
    const photos = shuffled.slice(0, pairCount);
    let selection = photos.map(photo => photo.src).sort().join('|');
    if (selection === lastSelection && shuffled.length > pairCount) {
      photos[0] = shuffled[pairCount];
      selection = photos.map(photo => photo.src).sort().join('|');
    }
    lastSelection = selection;
    const cards = shuffle(photos.flatMap((photo, index) => [{ ...photo, index }, { ...photo, index }]));
    status.textContent = '';
    restart.disabled = false;
    cards.forEach(({src, orientation, index}, position) => {
      const card = document.createElement('button');
      card.type = 'button'; card.className = 'memory-game-card';
      card.setAttribute('aria-label', `Tarjeta ${position + 1}, boca abajo`);
      const back = document.createElement('span'); back.className = 'memory-game-card-back'; back.setAttribute('aria-hidden', 'true');
      back.innerHTML = '<span class="memory-game-monogram"><span class="memory-game-initials">L <i>&amp;</i> L</span><span class="memory-game-heart">♡</span><span class="memory-game-names">LILY &amp; LEO</span></span>';
      const image = document.createElement('img'); image.src = src; image.alt = ''; image.draggable = false;
      if (orientation) image.classList.add(`memory-photo-${orientation}`);
      card.append(back, image);
      card.addEventListener('click', () => {
        if (locked || card.disabled || card === first?.card) return;
        if (!startedAt) { startedAt = Date.now(); timer = setInterval(updateTime, 1000); }
        card.classList.add('is-flipped');
        card.setAttribute('aria-label', `Tarjeta ${position + 1}, revelada`);
        if (!first) { first = {card, index, position}; return; }
        moves++; movesLabel.textContent = String(moves);
        if (first.index === index) {
          first.card.disabled = true; card.disabled = true;
          first.card.classList.add('is-matched'); card.classList.add('is-matched');
          first.card.setAttribute('aria-label', `Tarjeta ${first.position + 1}, pareja encontrada`);
          card.setAttribute('aria-label', `Tarjeta ${position + 1}, pareja encontrada`);
          pairs++; pairsLabel.textContent = `${pairs} / ${photos.length}`; first = null;
          status.textContent = pairs === photos.length ? '¡Encontraste todos nuestros recuerdos! ♡' : '¡Encontraste una pareja!';
          if (pairs === photos.length) {
            updateTime(); clearInterval(timer);
            pending = setTimeout(() => surprise.showModal(), 1600);
          }
        } else {
          locked = true; const previous = first; first = null;
          status.textContent = '';
          pending = setTimeout(() => {
            previous.card.classList.remove('is-flipped'); card.classList.remove('is-flipped');
            previous.card.setAttribute('aria-label', `Tarjeta ${previous.position + 1}, boca abajo`);
            card.setAttribute('aria-label', `Tarjeta ${position + 1}, boca abajo`); locked = false;
          }, 2500);
        }
      });
      board.append(card);
    });
  }
  restart.addEventListener('click', startGame);
  document.getElementById('surprise-close').addEventListener('click', () => surprise.close());
  startGame();
})();
