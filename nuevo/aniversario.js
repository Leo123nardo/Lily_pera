/* Mensajes de las tarjetas: se pueden completar conservando su orden. */
(() => {
  const messages = Array(20).fill('Aquí irá tu mensaje.');
  const grid = document.getElementById('anniversary-reasons-grid');
  if (grid) {
    messages.forEach((message, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'anniversary-reason';
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-label', `Abrir tarjeta ${index + 1}`);
      const inner = document.createElement('span');
      inner.className = 'anniversary-reason-inner';
      const front = document.createElement('span');
      front.className = 'anniversary-reason-face anniversary-reason-front';
      front.setAttribute('aria-hidden', 'true');
      const heart = document.createElement('span');
      heart.textContent = '♡';
      const number = document.createElement('small');
      number.textContent = String(index + 1).padStart(2, '0');
      front.append(heart, number);
      const back = document.createElement('span');
      back.className = 'anniversary-reason-face anniversary-reason-back';
      back.textContent = message;
      back.setAttribute('aria-hidden', 'true');
      inner.append(front, back);
      button.append(inner);
      button.addEventListener('click', () => {
        const isOpen = button.getAttribute('aria-expanded') !== 'true';
        button.setAttribute('aria-expanded', String(isOpen));
        button.setAttribute('aria-label', isOpen ? `Cerrar tarjeta ${index + 1}: ${message}` : `Abrir tarjeta ${index + 1}`);
        back.setAttribute('aria-hidden', String(!isOpen));
      });
      grid.append(button);
    });
  }

  const ending = document.querySelector('.anniversary-ending');
  const letterButton = document.querySelector('.anniversary-open-letter');
  const letter = document.getElementById('anniversary-letter-message');
  if (ending && letterButton && letter) {
    letterButton.addEventListener('click', () => {
      const isOpen = letterButton.getAttribute('aria-expanded') !== 'true';
      ending.classList.toggle('is-open', isOpen);
      letterButton.setAttribute('aria-expanded', String(isOpen));
      letterButton.textContent = isOpen ? 'Cerrar carta' : 'Abrelo';
      letter.hidden = !isOpen;
    });
  }

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('has-appeared');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.anniversary-reveal').forEach(section => observer.observe(section));
  }
})();
