(() => {
  const canvas = document.getElementById('drawing-canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const title = document.getElementById('drawing-title');
  const status = document.getElementById('drawing-status');
  const color = document.getElementById('drawing-color');
  const size = document.getElementById('drawing-size');
  const filled = document.getElementById('drawing-filled');
  const undoButton = document.getElementById('drawing-undo');
  const redoButton = document.getElementById('drawing-redo');
  const gallery = document.getElementById('drawing-gallery');
  const empty = document.getElementById('drawing-empty');
  const toolButtons = [...document.querySelectorAll('[data-tool]')];
  let tool = 'brush', active = false, start = null, preview = null, initialized = false;
  let undo = [], redo = [], timer = null, database = null, saveQueue = Promise.resolve();
  let currentRecord = null, signedInUser = null, firebase = null, auth = null, cloud = null;
  let editVersion = 0, sessionVersion = 0;

  function whiteCanvas() { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  function snapshot() { return ctx.getImageData(0, 0, canvas.width, canvas.height); }
  function setButtons() { undoButton.disabled = !undo.length; redoButton.disabled = !redo.length; }
  function beforeChange() { undo.push(snapshot()); if (undo.length > 15) undo.shift(); redo = []; editVersion++; setButtons(); }
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: Math.max(0, Math.min(canvas.width - 1, (event.clientX - rect.left) * canvas.width / rect.width)), y: Math.max(0, Math.min(canvas.height - 1, (event.clientY - rect.top) * canvas.height / rect.height)) };
  }
  function strokeStyle() { ctx.lineWidth = Number(size.value); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color.value; ctx.fillStyle = ctx.strokeStyle; }
  function shape(a, b) {
    strokeStyle(); ctx.beginPath();
    if (tool === 'line') { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
    if (tool === 'rectangle') ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y);
    if (tool === 'ellipse') ctx.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, Math.PI * 2);
    if (filled.checked && tool !== 'line') ctx.fill(); else ctx.stroke();
  }
  function floodFill(p) {
    const image = snapshot(), data = image.data, width = canvas.width, height = canvas.height;
    const x = Math.floor(p.x), y = Math.floor(p.y), offset = (y * width + x) * 4;
    const target = [data[offset], data[offset + 1], data[offset + 2], data[offset + 3]];
    const hex = color.value, replacement = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), 255];
    if (target.every((v, i) => v === replacement[i])) return;
    const matches = index => target.every((v, i) => data[index * 4 + i] === v);
    const stack = [y * width + x];
    while (stack.length) {
      const item = stack.pop(); if (!matches(item)) continue;
      let left = item, right = item;
      while (left % width && matches(left - 1)) left--;
      while (right % width < width - 1 && matches(right + 1)) right++;
      for (let i = left; i <= right; i++) {
        data.set(replacement, i * 4);
        if (i >= width && matches(i - width)) stack.push(i - width);
        if (i < width * (height - 1) && matches(i + width)) stack.push(i + width);
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  toolButtons.forEach(button => button.addEventListener('click', () => {
    tool = button.dataset.tool;
    toolButtons.forEach(item => { const selected = item === button; item.classList.toggle('is-active', selected); item.setAttribute('aria-pressed', String(selected)); });
  }));
  size.addEventListener('input', () => { document.getElementById('drawing-size-value').value = size.value; });
  canvas.addEventListener('pointerdown', event => {
    if (!initialized || active || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault(); canvas.setPointerCapture(event.pointerId); active = true; start = point(event); beforeChange();
    if (tool === 'fill') { floodFill(start); active = false; scheduleSave(); return; }
    if (tool === 'brush' || tool === 'eraser') { strokeStyle(); ctx.beginPath(); ctx.arc(start.x, start.y, Number(size.value) / 2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(start.x, start.y); }
    else preview = undo[undo.length - 1];
  });
  canvas.addEventListener('pointermove', event => {
    if (!active) return; event.preventDefault(); const next = point(event);
    if (tool === 'brush' || tool === 'eraser') { strokeStyle(); ctx.lineTo(next.x, next.y); ctx.stroke(); }
    else { ctx.putImageData(preview, 0, 0); shape(start, next); }
  });
  function finish(event) { if (!active) return; active = false; if (tool !== 'brush' && tool !== 'eraser') { ctx.putImageData(preview, 0, 0); shape(start, point(event)); } ctx.closePath(); scheduleSave(); }
  canvas.addEventListener('pointerup', finish); canvas.addEventListener('pointercancel', finish);
  undoButton.addEventListener('click', () => { if (!undo.length) return; redo.push(snapshot()); ctx.putImageData(undo.pop(), 0, 0); editVersion++; setButtons(); scheduleSave(); });
  redoButton.addEventListener('click', () => { if (!redo.length) return; undo.push(snapshot()); ctx.putImageData(redo.pop(), 0, 0); editVersion++; setButtons(); scheduleSave(); });
  document.getElementById('drawing-clear').addEventListener('click', () => { if (!confirm('¿Quieres limpiar el lienzo? Puedes deshacer este cambio.')) return; beforeChange(); whiteCanvas(); scheduleSave(); });
  document.getElementById('drawing-new').addEventListener('click', async () => {
    if (!confirm('¿Quieres comenzar un dibujo nuevo? El dibujo actual se conservará si lo guardaste.')) return;
    await flushSave(); currentRecord = null; title.value = 'Nuestro dibujo'; whiteCanvas(); undo = []; redo = []; editVersion++; setButtons(); scheduleSave();
  });
  document.getElementById('drawing-export').addEventListener('click', () => { const a = document.createElement('a'); a.download = `${(title.value.trim() || 'nuestro-dibujo').replace(/[\\/:*?"<>|]/g, '-')}.png`; a.href = canvas.toDataURL('image/png'); a.click(); });

  function openDatabase() { return new Promise((resolve, reject) => { const request = indexedDB.open('lily-leo-pizarron', 1); request.onupgradeneeded = () => request.result.createObjectStore('drawings', { keyPath: 'id' }); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
  function store(mode, operation) { return new Promise((resolve, reject) => { const transaction = database.transaction('drawings', mode), request = operation(transaction.objectStore('drawings')); transaction.oncomplete = () => resolve(request.result); transaction.onerror = () => reject(transaction.error); transaction.onabort = () => reject(transaction.error); }); }
  function asBlob() { return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No se pudo guardar el dibujo')), 'image/png')); }
  function scheduleSave() { if (!database) { status.textContent = 'El guardado local no está disponible; guarda en la galería o descarga una copia PNG.'; return; } status.textContent = 'Guardando borrador en este dispositivo…'; clearTimeout(timer); timer = setTimeout(flushSave, 700); }
  function flushSave() {
    clearTimeout(timer); if (!database || !signedInUser) return Promise.resolve();
    const owner = signedInUser.uid, record = currentRecord && { ...currentRecord }, name = title.value.trim() || 'Nuestro dibujo', image = asBlob();
    saveQueue = saveQueue.catch(() => {}).then(async () => {
      const blob = await image;
      await store('readwrite', db => db.put({ id: `draft:${owner}`, record, name, blob }));
      if (signedInUser?.uid === owner) status.textContent = 'Borrador guardado en este dispositivo';
    }).catch(() => { status.textContent = 'No se pudo guardar el borrador. Descarga una copia PNG.'; });
    return saveQueue;
  }
  function versionOf(timestamp) { return timestamp ? `${timestamp.seconds}:${timestamp.nanoseconds}` : ''; }
  async function refreshGallery() {
    if (!signedInUser) return;
    empty.hidden = false; empty.textContent = 'Cargando dibujos compartidos…';
    try {
      const results = await firebase.getDocsFromServer(firebase.query(firebase.collection(cloud, 'drawings'), firebase.orderBy('updatedAt', 'desc')));
      renderGallery(results.docs.map(item => ({ id: item.id, ...item.data() })));
    } catch (error) { empty.hidden = false; empty.textContent = 'No se pudieron cargar los dibujos. Comprueba tu conexión y vuelve a intentar.'; }
  }
  function renderGallery(records) {
    gallery.replaceChildren(); empty.hidden = records.length > 0; empty.textContent = 'Todavía no hay dibujos compartidos.';
    records.forEach(record => {
      const card = document.createElement('article'); card.className = 'drawing-saved';
      const image = document.createElement('img'); image.alt = `Dibujo: ${record.name}`; image.src = record.image; image.loading = 'lazy';
      const info = document.createElement('div'); info.className = 'drawing-saved-info';
      const name = document.createElement('strong'); name.textContent = record.name;
      const time = document.createElement('time'); const date = record.updatedAt?.toDate();
      if (date) { time.dateTime = date.toISOString(); time.textContent = `${record.createdBy === signedInUser.email ? 'Por ti' : 'Compartido contigo'} · ${date.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}`; }
      const actions = document.createElement('div'); actions.className = 'drawing-saved-actions';
      const open = document.createElement('button'); open.type = 'button'; open.textContent = 'Abrir'; open.setAttribute('aria-label', `Abrir ${record.name}`);
      open.addEventListener('click', async () => {
        if (!confirm('¿Abrir este dibujo? El borrador actual será reemplazado. Guarda primero los cambios que quieras conservar.')) return;
        try { await flushSave(); await loadImage(record.image); currentRecord = { id: record.id, version: versionOf(record.updatedAt) }; title.value = record.name; undo = []; redo = []; editVersion++; setButtons(); scheduleSave(); canvas.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        catch { status.textContent = 'No se pudo abrir el dibujo.'; }
      });
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Eliminar'; remove.setAttribute('aria-label', `Eliminar ${record.name}`);
      remove.addEventListener('click', async () => {
        if (!confirm(`¿Eliminar “${record.name}” de la galería compartida? Ambos dejarán de verlo.`)) return;
        try { await firebase.deleteDoc(firebase.doc(cloud, 'drawings', record.id)); if (currentRecord?.id === record.id) { currentRecord = null; await flushSave(); } await refreshGallery(); }
        catch { status.textContent = 'No se pudo eliminar el dibujo. Inténtalo de nuevo.'; }
      });
      actions.append(open, remove); info.append(name, time, actions); card.append(image, info); gallery.append(card);
    });
  }
  function loadImage(src) { return new Promise((resolve, reject) => { const image = new Image(); image.onload = () => { whiteCanvas(); ctx.drawImage(image, 0, 0, canvas.width, canvas.height); resolve(); }; image.onerror = () => reject(new Error('No se pudo abrir el dibujo')); image.src = src; }); }
  async function loadDraft(draft) { const url = URL.createObjectURL(draft.blob); try { await loadImage(url); } finally { URL.revokeObjectURL(url); } title.value = draft.name; currentRecord = draft.record || null; }
  function imageForCloud() {
    let image = canvas.toDataURL('image/png');
    if (image.length <= 900000) return image;
    for (const quality of [.92, .82, .72, .6]) { image = canvas.toDataURL('image/webp', quality); if (image.length <= 900000) return image; }
    throw new Error('El dibujo es demasiado grande para guardarlo. Descarga una copia PNG.');
  }
  async function saveShared(asCopy = false) {
    if (!signedInUser) return;
    const button = document.getElementById('drawing-save'), copyButton = document.getElementById('drawing-save-copy'), user = signedInUser, originalRecord = !asCopy && currentRecord && { ...currentRecord }, savedVersion = editVersion;
    let committed = false, savedId = null;
    button.disabled = true; copyButton.disabled = true; status.textContent = 'Guardando en la galería compartida…';
    try {
      const image = imageForCloud(), name = title.value.trim() || 'Nuestro dibujo';
      const ref = originalRecord ? firebase.doc(cloud, 'drawings', originalRecord.id) : firebase.doc(firebase.collection(cloud, 'drawings'));
      savedId = ref.id;
      await firebase.runTransaction(cloud, async transaction => {
        const existing = await transaction.get(ref);
        if (originalRecord && (!existing.exists() || versionOf(existing.data().updatedAt) !== originalRecord.version)) throw new Error('Este dibujo cambió desde que lo abriste. Usa «Guardar copia» para conservar tu trabajo.');
        if (!originalRecord && existing.exists()) throw new Error('No se pudo crear el dibujo. Inténtalo de nuevo.');
        const previous = existing.exists() ? existing.data() : null;
        transaction.set(ref, { name, image, createdBy: previous?.createdBy || user.email, createdAt: previous?.createdAt || firebase.serverTimestamp(), updatedAt: firebase.serverTimestamp() });
      });
      committed = true;
      const saved = await firebase.getDocFromServer(ref);
      if (signedInUser?.uid !== user.uid) return;
      currentRecord = { id: ref.id, version: versionOf(saved.data().updatedAt) };
      await flushSave(); await refreshGallery();
      status.textContent = editVersion === savedVersion ? 'Dibujo guardado en la galería compartida' : 'Dibujo guardado; tienes cambios nuevos sin compartir';
    } catch (error) {
      if (committed) { currentRecord = { id: savedId, version: null }; status.textContent = 'Dibujo guardado. Actualiza la galería y ábrelo antes de volver a editarlo.'; }
      else status.textContent = error.message?.startsWith('Este dibujo') || error.message?.startsWith('El dibujo es demasiado') ? error.message : 'No se pudo guardar en la galería. Revisa la conexión e inténtalo de nuevo.';
    }
    finally { button.disabled = false; copyButton.disabled = false; }
  }
  title.addEventListener('input', () => { editVersion++; scheduleSave(); });
  document.getElementById('drawing-save').addEventListener('click', () => saveShared());
  document.getElementById('drawing-save-copy').addEventListener('click', () => saveShared(true));
  document.getElementById('drawing-refresh').addEventListener('click', refreshGallery);
  const authStatus = document.getElementById('drawing-auth-status'), login = document.getElementById('drawing-login'), logout = document.getElementById('drawing-logout'), workspace = document.getElementById('drawing-workspace');
  login.addEventListener('click', async () => { try { login.disabled = true; await firebase.signInWithPopup(auth, new firebase.GoogleAuthProvider()); } catch (error) { authStatus.textContent = 'No se pudo iniciar sesión. Inténtalo de nuevo y permite la ventana de Google.'; } finally { login.disabled = false; } });
  logout.addEventListener('click', async () => { await flushSave(); await firebase.signOut(auth); });
  async function initialize() {
    whiteCanvas();
    try { database = await openDatabase(); } catch { database = null; }
    try {
      const [appModule, authModule, firestoreModule] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js'),
        import('https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js')
      ]);
      firebase = { ...authModule, ...firestoreModule };
      const app = appModule.initializeApp({ apiKey: 'AIzaSyAxCxem89p4-rQyljDGHkmYV2Aj0UP9as8', authDomain: 'lily-y-leo-pizarron.firebaseapp.com', projectId: 'lily-y-leo-pizarron', storageBucket: 'lily-y-leo-pizarron.firebasestorage.app', messagingSenderId: '217931322167', appId: '1:217931322167:web:74f79f97dd9324c0da40b2' });
      auth = authModule.getAuth(app); cloud = firestoreModule.getFirestore(app);
      firebase.onAuthStateChanged(auth, async user => {
        const session = ++sessionVersion; initialized = false; signedInUser = null; workspace.hidden = true; gallery.replaceChildren(); whiteCanvas(); undo = []; redo = []; currentRecord = null; title.value = 'Nuestro dibujo'; setButtons();
        login.hidden = true; logout.hidden = !user;
        if (!user) { authStatus.textContent = 'Entra con tu cuenta de Google para ver y guardar sus dibujos.'; login.hidden = false; return; }
        authStatus.textContent = 'Comprobando acceso…';
        try {
          const results = await firebase.getDocsFromServer(firebase.query(firebase.collection(cloud, 'drawings'), firebase.orderBy('updatedAt', 'desc')));
          if (session !== sessionVersion) return;
          signedInUser = user;
          if (database) { const draft = await store('readonly', objectStore => objectStore.get(`draft:${user.uid}`)); if (draft && session === sessionVersion) await loadDraft(draft); }
          if (session !== sessionVersion) return;
          initialized = true; workspace.hidden = false; logout.hidden = false; authStatus.textContent = `Sesión iniciada como ${user.displayName || 'Lily o Leo'}`;
          status.textContent = database ? 'Borrador guardado en este dispositivo' : 'El guardado local no está disponible; puedes guardar en la galería.';
          renderGallery(results.docs.map(item => ({ id: item.id, ...item.data() })));
        } catch (error) {
          if (session !== sessionVersion) return;
          signedInUser = null; authStatus.textContent = error.code === 'permission-denied' ? 'Esta cuenta no tiene acceso al pizarrón. Cierra sesión y usa una cuenta autorizada.' : 'No se pudo verificar el acceso. Revisa tu conexión y vuelve a entrar.';
        }
      });
    } catch { authStatus.textContent = 'No se pudo conectar con el pizarrón. Revisa tu conexión y recarga la página.'; }
  }
  initialize();
})();
