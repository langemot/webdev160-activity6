// ============================================================
//  Activity 6: Interactive To-Do List (Enhanced) — scripts.js
// ============================================================

// ── Utility: log messages to the #output debug panel ────────
function logOutput(message, type = 'info') {
  const output = document.getElementById('output');
  const p = document.createElement('p');
  p.className = type;
  p.textContent = '> ' + message;
  output.appendChild(p);
  if (type === 'error') console.error(message);
  else if (type === 'warn') console.warn(message);
  else console.log(`[${type.toUpperCase()}] ${message}`);
}

// ── Init output panel ────────────────────────────────────────
(function initOutputPanel() {
  const output = document.getElementById('output');
  const heading = document.createElement('h2');
  heading.textContent = 'Console Output';
  output.appendChild(heading);
})();

// ── Application State ────────────────────────────────────────
const appState = {
  tasks: [],        // array of task objects
  nextId: 1,        // unique ID counter
  currentFilter: 'all'  // active filter
};

// ============================================================
//  createTaskElement(task)
//  Builds and returns a <li> DOM element for a given task
// ============================================================
function createTaskElement(task) {
  const li = document.createElement('li');
  li.dataset.id = task.id;
  if (task.completed) li.classList.add('done');

  // Priority bar
  const priorityBar = document.createElement('div');
  priorityBar.className = 'task-priority priority-' + task.priority;

  // Task text
  const textSpan = document.createElement('span');
  textSpan.className = 'task-text';
  textSpan.textContent = task.text;

  // Double-click to edit
  textSpan.addEventListener('dblclick', () => editTask(task.id, textSpan));

  // Badge
  const badge = document.createElement('span');
  badge.className = 'task-badge';
  badge.textContent = task.completed ? 'done ✓' : 'pending';

  // Action buttons
  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'task-btn toggle-btn';
  toggleBtn.textContent = task.completed ? 'Undo' : 'Done';
  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleTaskStatus(task.id);
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'task-btn delete-btn';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    deleteTask(task.id);
  });

  actions.appendChild(toggleBtn);
  actions.appendChild(deleteBtn);

  li.appendChild(priorityBar);
  li.appendChild(textSpan);
  li.appendChild(badge);
  li.appendChild(actions);

  return li;
}

// ============================================================
//  addTask()
//  Reads input and priority, creates a task, adds to state/DOM
// ============================================================
function addTask() {
  const input = document.getElementById('task-input');
  const taskText = input.value.trim();
  const priority = document.getElementById('prioritySelect').value;

  if (taskText === '') {
    logOutput('Validation failed: empty input — task not added', 'error');
    input.focus();
    return;
  }

  // Create task object
  const task = {
    id: appState.nextId++,
    text: taskText,
    priority: priority,
    completed: false,
    timestamp: new Date().toLocaleTimeString()
  };

  appState.tasks.push(task);

  const li = createTaskElement(task);
  document.getElementById('todo-list').appendChild(li);

  input.value = '';
  input.focus();

  updateTaskStats();
  filterTasks(appState.currentFilter);
  updateEmptyState();
  logOutput(`Task added: "${taskText}" [${priority}]`, 'success');
}

// ============================================================
//  deleteTask(taskId)
//  Removes a task from state and DOM
// ============================================================
function deleteTask(taskId) {
  if (!confirm('Are you sure you want to delete this task?')) return;

  // Remove from state
  appState.tasks = appState.tasks.filter(t => t.id !== taskId);

  // Remove from DOM
  const li = document.querySelector(`#todo-list li[data-id="${taskId}"]`);
  if (li) li.remove();

  updateTaskStats();
  updateEmptyState();
  logOutput(`Task ${taskId} deleted`, 'warn');
}

// ============================================================
//  toggleTaskStatus(taskId)
//  Flips completed status for a task
// ============================================================
function toggleTaskStatus(taskId) {
  const task = appState.tasks.find(t => t.id === taskId);
  if (!task) return;

  task.completed = !task.completed;

  // Re-render the task element
  const li = document.querySelector(`#todo-list li[data-id="${taskId}"]`);
  if (li) {
    const newLi = createTaskElement(task);
    li.replaceWith(newLi);
  }

  updateTaskStats();
  filterTasks(appState.currentFilter);
  logOutput(`Task ${taskId} marked as ${task.completed ? 'DONE' : 'PENDING'}`, task.completed ? 'success' : 'warn');
}

// ============================================================
//  editTask(taskId, textSpan)
//  Double-click to edit a task inline
// ============================================================
function editTask(taskId, textSpan) {
  const task = appState.tasks.find(t => t.id === taskId);
  if (!task) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.value = task.text;
  input.style.flex = '1';
  input.style.padding = '4px 8px';
  input.style.borderRadius = '6px';
  input.style.border = '2px solid #667eea';
  input.style.fontSize = '0.95rem';

  textSpan.replaceWith(input);
  input.focus();

  function saveEdit() {
    const newText = input.value.trim();
    if (newText !== '') {
      task.text = newText;
      logOutput(`Task ${taskId} edited: "${newText}"`, 'info');
    }
    const newSpan = document.createElement('span');
    newSpan.className = 'task-text';
    newSpan.textContent = task.text;
    newSpan.addEventListener('dblclick', () => editTask(task.id, newSpan));
    input.replaceWith(newSpan);
  }

  input.addEventListener('blur', saveEdit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') {
      input.value = task.text;
      input.blur();
    }
  });
}

// ============================================================
//  updateTaskStats()
//  Updates the stats bar totals
// ============================================================
function updateTaskStats() {
  const total   = appState.tasks.length;
  const done    = appState.tasks.filter(t => t.completed).length;
  const pending = total - done;

  document.getElementById('stat-total').textContent   = total;
  document.getElementById('stat-done').textContent    = done;
  document.getElementById('stat-pending').textContent = pending;
}

// ============================================================
//  filterTasks(filterType)
//  Shows or hides tasks based on filter
// ============================================================
function filterTasks(filterType) {
  appState.currentFilter = filterType;

  const items = document.querySelectorAll('#todo-list li');
  items.forEach(li => {
    const taskId = parseInt(li.dataset.id);
    const task = appState.tasks.find(t => t.id === taskId);
    if (!task) return;

    if (filterType === 'all') {
      li.classList.remove('hidden');
    } else if (filterType === 'completed') {
      li.classList.toggle('hidden', !task.completed);
    } else if (filterType === 'pending') {
      li.classList.toggle('hidden', task.completed);
    }
  });
}

// ============================================================
//  updateEmptyState()
//  Shows or hides the empty state message
// ============================================================
function updateEmptyState() {
  const emptyState = document.getElementById('emptyState');
  emptyState.classList.toggle('hidden', appState.tasks.length > 0);
}

// ── Filter button click handlers ────────────────────────────
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filterTasks(btn.dataset.filter);
    logOutput(`Filter set to: ${btn.dataset.filter}`, 'info');
  });
});

// ── Bulk Action: Mark All Done ───────────────────────────────
document.getElementById('markAllDoneBtn').addEventListener('click', () => {
  appState.tasks.forEach(task => { task.completed = true; });

  // Re-render all tasks
  const list = document.getElementById('todo-list');
  list.innerHTML = '';
  appState.tasks.forEach(task => list.appendChild(createTaskElement(task)));

  updateTaskStats();
  filterTasks(appState.currentFilter);
  logOutput('All tasks marked as done', 'success');
});

// ── Bulk Action: Delete Completed ───────────────────────────
document.getElementById('deleteCompletedBtn').addEventListener('click', () => {
  if (!confirm('Delete all completed tasks?')) return;

  appState.tasks = appState.tasks.filter(t => !t.completed);

  const list = document.getElementById('todo-list');
  list.innerHTML = '';
  appState.tasks.forEach(task => list.appendChild(createTaskElement(task)));

  updateTaskStats();
  updateEmptyState();
  logOutput('Completed tasks deleted', 'warn');
});

// ── Bulk Action: Clear All ───────────────────────────────────
document.getElementById('clearAllBtn').addEventListener('click', () => {
  if (!confirm('Clear ALL tasks?')) return;

  appState.tasks = [];
  document.getElementById('todo-list').innerHTML = '';

  updateTaskStats();
  updateEmptyState();
  logOutput('All tasks cleared', 'warn');
});

// ── Enter key to add task ────────────────────────────────────
document.getElementById('task-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') addTask();
});

// ── Init ─────────────────────────────────────────────────────
updateEmptyState();
logOutput('scripts.js loaded — Activity 6 ready ✔', 'success');
console.log('%cActivity 6 To-Do List ready!', 'color: #667eea; font-weight: bold; font-size: 14px;');