// Interfaz: habla con la API en /api/tasks. Sin frameworks ni paso de build.
const $ = (id) => document.getElementById(id);
const form = $('new-task');
const list = $('tasks');
let doneCount = 0;

async function api(path, options = {}) {
  const res = await fetch(path, { headers: { 'content-type': 'application/json' }, ...options });
  if (res.status === 204) return null;
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? 'Error inesperado');
  return body;
}

function showError(message = '') {
  $('error').textContent = message;
}

function renderTask(task) {
  const li = document.createElement('li');
  li.className = task.done ? 'done' : '';

  const check = document.createElement('input');
  check.type = 'checkbox';
  check.checked = task.done;
  check.setAttribute('aria-label', `Marcar "${task.title}" como hecha`);
  check.addEventListener('change', () => run(() => api(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ done: check.checked }) })));

  const title = document.createElement('span');
  title.className = 'title';
  title.textContent = task.title;

  const subject = document.createElement('span');
  subject.className = 'subject';
  subject.textContent = task.subject;

  const del = document.createElement('button');
  del.className = 'delete';
  del.textContent = '✕';
  del.setAttribute('aria-label', `Eliminar "${task.title}"`);
  del.addEventListener('click', () => run(() => api(`/api/tasks/${task.id}`, { method: 'DELETE' })));

  li.append(check, title, subject, del);
  return li;
}

async function refresh() {
  const { tasks, summary } = await api('/api/tasks');
  list.replaceChildren(...tasks.map(renderTask));
  doneCount = summary.done;
  $('empty').hidden = tasks.length > 0;
  $('summary').textContent = `${summary.pending} pendientes · ${summary.done} hechas · ${summary.total} en total`;
}

async function run(action) {
  try {
    showError();
    await action();
    await refresh();
  } catch (err) {
    showError(err.message);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const body = { title: $('title').value, subject: $('subject').value };
  run(async () => {
    await api('/api/tasks', { method: 'POST', body: JSON.stringify(body) });
    form.reset();
  });
});

const clearDone = document.createElement('button');
clearDone.type = 'button';
clearDone.id = 'clear-done';
clearDone.textContent = 'Borrar completadas';
clearDone.addEventListener('click', () => {
  if (doneCount === 0) {
    showError('No hay tareas completadas para borrar');
    return;
  }
  if (!confirm('¿Borrar todas las tareas completadas?')) return;
  run(() => api('/api/tasks/done', { method: 'DELETE' }));
});
form.after(clearDone);

const holaBtn = $('hola-btn');
const holaModal = $('hola-modal');
const holaClose = $('hola-modal-close');

function openHolaModal() {
  if (holaModal) {
    holaModal.hidden = false;
    if (holaClose) holaClose.focus();
  }
}
function closeHolaModal() {
  if (holaModal) {
    holaModal.hidden = true;
    if (holaBtn) holaBtn.focus();
  }
}
if (holaBtn) holaBtn.addEventListener('click', openHolaModal);
if (holaClose) holaClose.addEventListener('click', closeHolaModal);
if (holaModal) {
  holaModal.addEventListener('click', (event) => {
    if (event.target === holaModal) closeHolaModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !holaModal.hidden) closeHolaModal();
  });
}
holaModal?.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeHolaModal();
});

async function init() {
  const subjects = await api('/api/subjects');
  $('subject').replaceChildren(...subjects.map((s) => new Option(s, s)));
  $('subject').value = 'Otra';
  await refresh();
}

init().catch((err) => showError(err.message));
