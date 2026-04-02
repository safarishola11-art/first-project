document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');
  const taskCounter = document.getElementById('task-counter');
  const emptyState = document.getElementById('empty-state');
  const filterBtns = document.querySelectorAll('.filter-btn');

  let todos = [];
  let currentFilter = 'all';

  // Initialize App
  function init() {
    loadTodos();
    renderTodos();
  }

  // Load from Local Storage
  function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      todos = JSON.parse(savedTodos);
    }
  }

  // Save to Local Storage
  function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    updateCounter();
  }

  // Render Todos to DOM
  function renderTodos() {
    todoList.innerHTML = '';
    
    let filteredTodos = todos;
    if (currentFilter === 'active') {
      filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
      filteredTodos = todos.filter(t => t.completed);
    }

    if (filteredTodos.length === 0) {
      todoList.style.display = 'none';
      emptyState.classList.add('show');
    } else {
      todoList.style.display = 'flex';
      emptyState.classList.remove('show');
      
      filteredTodos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;
        
        // Use a stagger effect for initial load
        li.style.animationDelay = `${index * 0.05}s`;

        li.innerHTML = `
          <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
          <span class="todo-text">${escapeHTML(todo.text)}</span>
          <button class="delete-btn" aria-label="Delete task">
            <i class="uil uil-trash-alt"></i>
          </button>
        `;

        todoList.appendChild(li);
      });
    }

    updateCounter();
  }

  // Add Todo
  function addTodo(text) {
    const newTodo = {
      id: Date.now().toString(),
      text: text,
      completed: false
    };
    todos.unshift(newTodo); // Add to beginning
    saveTodos();
    renderTodos();
  }

  // Toggle Todo
  function toggleTodo(id) {
    todos = todos.map(todo => {
      if (todo.id === id) {
        return { ...todo, completed: !todo.completed };
      }
      return todo;
    });
    saveTodos();
    renderTodos();
  }

  // Delete Todo
  function deleteTodo(id, element) {
    // Add slide out animation before removing
    element.classList.add('remove-anim');
    
    setTimeout(() => {
      todos = todos.filter(todo => todo.id !== id);
      saveTodos();
      renderTodos();
    }, 400); // Matches CSS animation duration
  }

  // Update Counter Text
  function updateCounter() {
    const pendingCount = todos.filter(t => !t.completed).length;
    taskCounter.textContent = `${pendingCount} task${pendingCount !== 1 ? 's' : ''} left`;
  }

  // Set Filter
  function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(btn => {
      if (btn.dataset.filter === filter) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    renderTodos();
  }

  // Event Listeners
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (text) {
      addTodo(text);
      input.value = '';
    }
  });

  todoList.addEventListener('click', (e) => {
    const item = e.target.closest('.todo-item');
    if (!item) return;

    const id = item.dataset.id;

    if (e.target.closest('.delete-btn')) {
      deleteTodo(id, item);
    } else if (e.target.closest('.todo-checkbox') || e.target.classList.contains('todo-text')) {
      // Toggle if clicking checkbox or text
      if (e.target.classList.contains('todo-text')) {
        // if user clicked text, manually check the checkbox 
        // this triggers the toggle logic on next render
      }
      // To prevent double triggering on label click vs checking checkbox
      if(!e.target.closest('.todo-checkbox')) {
         item.querySelector('.todo-checkbox').checked = !item.querySelector('.todo-checkbox').checked;
      }
      toggleTodo(id);
    }
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      setFilter(e.target.dataset.filter);
    });
  });

  // Utility to prevent XSS
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  // Run
  init();
});
