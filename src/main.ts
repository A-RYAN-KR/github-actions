import { Todo, FilterType } from './types';
import { filterTodos, calculateStats } from './utils';

// State Management
let todos: Todo[] = JSON.parse(localStorage.getItem('todos') || '[]');
let currentFilter: FilterType = 'ALL';

// Environment variables configuration (Vite exposes these)
const VITE_ENABLE_PREMIUM = import.meta.env.VITE_ENABLE_PREMIUM === 'true';
const VITE_ANALYTICS_KEY = import.meta.env.VITE_ANALYTICS_KEY || '';

// type error
let temp: Todo = 30;
console.log(temp);

// DOM Elements
const todoForm = document.getElementById('todo-form') as HTMLFormElement;
const todoInput = document.getElementById('todo-input') as HTMLInputElement;
const todoList = document.getElementById('todo-list') as HTMLUListElement;
const statsTotal = document.getElementById('stats-total') as HTMLSpanElement;
const statsActive = document.getElementById('stats-active') as HTMLSpanElement;
const statsPct = document.getElementById('stats-pct') as HTMLSpanElement;
const clearCompletedBtn = document.getElementById('clear-completed-btn') as HTMLButtonElement;
const premiumBadgeContainer = document.getElementById('premium-badge-container') as HTMLDivElement;
const analyticsSection = document.getElementById('analytics-section') as HTMLDivElement;

// Event Listeners for Filters
const filterButtons = document.querySelectorAll('.tab-btn');
filterButtons.forEach(btn => {
  btn.addEventListener('click', (e) => {
    const target = e.target as HTMLButtonElement;
    filterButtons.forEach(b => b.classList.remove('active'));
    target.classList.add('active');
    currentFilter = (target.dataset.filter || 'ALL') as FilterType;
    render();
  });
});

// Setup Premium Badge UI
function setupPremiumFeatures() {
  if (VITE_ENABLE_PREMIUM) {
    premiumBadgeContainer.innerHTML = `
      <span class="premium-badge">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right: 4px;">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        Premium Mode
      </span>
    `;
  } else {
    premiumBadgeContainer.innerHTML = `
      <span class="premium-badge inactive">Standard Tier</span>
    `;
  }

  // Setup Analytics section
  if (VITE_ANALYTICS_KEY) {
    // Redact for display
    const maskedKey = VITE_ANALYTICS_KEY.length > 8 
      ? VITE_ANALYTICS_KEY.substring(0, 4) + '...' + VITE_ANALYTICS_KEY.substring(VITE_ANALYTICS_KEY.length - 4)
      : '********';

    analyticsSection.innerHTML = `
      <div class="premium-analytics-box">
        <div class="analytics-title">
          <span>✨ Enterprise Analytics Enabled</span>
          <span class="analytics-key-badge">${maskedKey}</span>
        </div>
        <div class="analytics-value">
          Real-time synchronization active. Performance metrics telemetry is reporting to node-endpoint.
        </div>
      </div>
    `;
  } else {
    analyticsSection.innerHTML = `
      <div class="premium-analytics-box" style="background: rgba(255, 255, 255, 0.02); border-color: rgba(255, 255, 255, 0.05);">
        <div class="analytics-title" style="color: var(--text-secondary);">
          <span>📊 Analytics Inactive</span>
          <span class="analytics-key-badge" style="color: var(--accent-secondary); border-color: rgba(236,72,153,0.2);">MISSING KEY</span>
        </div>
        <div class="analytics-value">
          GitHub secret <code>VITE_ANALYTICS_KEY</code> is not injected. Inject this variable during workflow run to enable telemetry module.
        </div>
      </div>
    `;
  }
}

// Save to LocalStorage
function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// Add Todo
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  const newTodo: Todo = {
    id: crypto.randomUUID(),
    text,
    completed: false,
    createdAt: new Date().toISOString()
  };

  todos.push(newTodo);
  saveTodos();
  todoInput.value = '';
  render();
});

// Toggle Todo
function toggleTodo(id: string) {
  todos = todos.map(todo => 
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  render();
}

// Delete Todo
function deleteTodo(id: string) {
  todos = todos.filter(todo => todo.id !== id);
  saveTodos();
  render();
}

// Clear Completed
clearCompletedBtn.addEventListener('click', () => {
  todos = todos.filter(todo => !todo.completed);
  saveTodos();
  render();
});

// Render UI
function render() {
  const filtered = filterTodos(todos, currentFilter);
  const stats = calculateStats(todos);

  // Update Stats UI
  statsTotal.textContent = stats.total.toString();
  statsActive.textContent = stats.active.toString();
  statsPct.textContent = `${stats.completionRate}%`;

  // Render List
  todoList.innerHTML = '';
  
  if (filtered.length === 0) {
    const emptyMsg = document.createElement('li');
    emptyMsg.className = 'empty-state';
    emptyMsg.textContent = currentFilter === 'ALL' 
      ? 'Your task board is empty. Write a task above to begin!' 
      : `No ${currentFilter.toLowerCase()} tasks found.`;
    todoList.appendChild(emptyMsg);
    return;
  }

  filtered.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    
    // Todo Content wrapper
    const contentDiv = document.createElement('div');
    contentDiv.className = 'todo-item-content';

    // Checkbox container
    const label = document.createElement('label');
    label.className = 'checkbox-container';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const checkmark = document.createElement('span');
    checkmark.className = 'checkmark';

    label.appendChild(checkbox);
    label.appendChild(checkmark);

    // Text label
    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.text;

    contentDiv.appendChild(label);
    contentDiv.appendChild(textSpan);

    // Delete Button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.ariaLabel = 'Delete todo';
    deleteBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      </svg>
    `;
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.appendChild(contentDiv);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  });
}

// Initial Run
setupPremiumFeatures();
render();
