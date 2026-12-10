(() => {
  // Cambia estas rutas por las fotos que quieras; cada foto forma una pareja.
  const photos = [
    'assets/LilyDiminuta.jpeg', 'assets/Yop13.jpeg', 'assets/LiLyAlien.jpeg',
    'assets/graduacion/glily-07.jpeg', 'assets/graduacion/glily-08.jpeg',
    'assets/graduacion/glily-13.jpeg', 'assets/graduacion/glily-17.jpeg',
    'assets/graduacion/glily-18.jpeg'
  ];
  const board = document.getElementById('game-board');
  const movesLabel = document.getElementById('game-moves');
  const timeLabel = document.getElementById('game-time');
  const pairsLabel = document.getElementById('game-pairs');
  const status = document.getElementById('game-status');
  const surprise = document.getElementById('game-surprise');
  let first, locked, moves, pairs, startedAt, timer, pending;

  function updateTime() {
    const seconds = Math.floor((Date.now() - startedAt) / 1000);
    timeLabel.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function startGame() {
    clearInterval(timer);
    clearTimeout(pending);
    if (surprise.open) surprise.close();
    first = null; locked = false; moves = 0; pairs = 0; startedAt = null;
    movesLabel.textContent = '0'; timeLabel.textContent = '00:00';
    pairsLabel.textContent = `0 / ${photos.length}`;
    status.textContent = '';
    board.replaceChildren();
    const cards = photos.flatMap((src, index) => [{ src, index }, { src, index }]);
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    cards.forEach(({src, index}, position) => {
      const card = document.createElement('button');
      card.type = 'button'; card.className = 'memory-game-card';
      card.setAttribute('aria-label', `Tarjeta ${position + 1}, boca abajo`);
      const back = document.createElement('span'); back.className = 'memory-game-card-back'; back.setAttribute('aria-hidden', 'true');
      back.innerHTML = '<span class="memory-game-monogram"><span class="memory-game-initials">L <i>&amp;</i> L</span><span class="memory-game-heart">♡</span><span class="memory-game-names">LILY &amp; LEO</span></span>';
      const image = document.createElement('img'); image.src = src; image.alt = ''; image.draggable = false;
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
  document.getElementById('game-restart').addEventListener('click', startGame);
  document.getElementById('surprise-restart').addEventListener('click', () => {
    startGame();
    document.getElementById('game-restart').focus();
  });
  document.getElementById('surprise-close').addEventListener('click', () => surprise.close());
  startGame();
})();
