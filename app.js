'use strict';

const STORAGE_KEY = 'todolist_items';

let todos = load();
let currentFilter = 'all';

const input     = document.getElementById('todo-input');
const addBtn    = document.getElementById('add-btn');
const list      = document.getElementById('todo-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearBtn  = document.getElementById('clear-btn');
const remainingEl = document.getElementById('remaining-count');
const footer    = document.getElementById('footer');
const emptyState = document.getElementById('empty-state');
const dateEl    = document.getElementById('today-date');

// 오늘 날짜 표시
dateEl.textContent = new Date().toLocaleDateString('ko-KR', {
  year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
});

// 이벤트 바인딩
addBtn.addEventListener('click', addTodo);
input.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

clearBtn.addEventListener('click', () => {
  todos = todos.filter(t => !t.done);
  save();
  render();
});

function addTodo() {
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }
  todos.unshift({ id: Date.now(), text, done: false });
  input.value = '';
  save();
  render();
  input.focus();
}

function toggleTodo(id) {
  const t = todos.find(t => t.id === id);
  if (t) { t.done = !t.done; save(); render(); }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function updateText(id, newText) {
  const t = todos.find(t => t.id === id);
  if (t) {
    const trimmed = newText.trim();
    if (trimmed) { t.text = trimmed; save(); }
    else { deleteTodo(id); }
  }
}

function render() {
  const filtered = todos.filter(t => {
    if (currentFilter === 'active') return !t.done;
    if (currentFilter === 'completed') return t.done;
    return true;
  });

  list.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.add('show');
  } else {
    emptyState.classList.remove('show');
    filtered.forEach(t => list.appendChild(createItem(t)));
  }

  // 푸터
  const activeCount = todos.filter(t => !t.done).length;
  const hasCompleted = todos.some(t => t.done);

  if (todos.length === 0) {
    footer.classList.add('hidden');
  } else {
    footer.classList.remove('hidden');
    remainingEl.textContent = `남은 항목 ${activeCount}개`;
    clearBtn.style.visibility = hasCompleted ? 'visible' : 'hidden';
  }
}

function createItem(todo) {
  const li = document.createElement('li');
  li.className = 'todo-item' + (todo.done ? ' done' : '');
  li.dataset.id = todo.id;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'todo-checkbox';
  checkbox.checked = todo.done;
  checkbox.addEventListener('change', () => toggleTodo(todo.id));

  const span = document.createElement('span');
  span.className = 'todo-text';
  span.textContent = todo.text;
  span.contentEditable = 'true';
  span.spellcheck = false;

  span.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); span.blur(); }
    if (e.key === 'Escape') {
      span.textContent = todo.text;
      span.blur();
    }
  });

  span.addEventListener('blur', () => {
    updateText(todo.id, span.textContent);
  });

  // 체크박스 영역 클릭시 편집 안되도록
  span.addEventListener('click', e => {
    if (todo.done) e.preventDefault();
  });

  const delBtn = document.createElement('button');
  delBtn.className = 'delete-btn';
  delBtn.innerHTML = '&#x2715;';
  delBtn.title = '삭제';
  delBtn.addEventListener('click', () => deleteTodo(todo.id));

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(delBtn);
  return li;
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

render();
