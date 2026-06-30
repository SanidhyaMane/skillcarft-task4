let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

const taskInput = document.getElementById('task-input');
const dueDateInput = document.getElementById('due-date');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const statsElement = document.getElementById('task-count');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');

// Add new task
function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const dueDate = dueDateInput.value;

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        dueDate: dueDate || null,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask); // Add to top
    saveTasks();
    renderTasks();
    
    taskInput.value = '';
    dueDateInput.value = '';
}

// Render all tasks
function renderTasks() {
    taskList.innerHTML = '';
    
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    filteredTasks.forEach(task => {
        const taskEl = document.createElement('li');
        taskEl.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const dueHTML = task.dueDate 
            ? `<div class="task-due">📅 ${new Date(task.dueDate).toLocaleString()}</div>` 
            : '';
        
        taskEl.innerHTML = `
            <div class="task-checkbox" data-id="${task.id}"></div>
            <div class="task-text">${task.text}</div>
            ${dueHTML}
            <div class="task-actions">
                <button class="btn-edit" data-id="${task.id}">Edit</button>
                <button class="btn-delete" data-id="${task.id}">Delete</button>
            </div>
        `;
        
        taskList.appendChild(taskEl);
    });

    updateStats();
}

// Toggle complete
function toggleComplete(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveTasks();
    renderTasks();
}

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    const newText = prompt('Edit task:', task.text);
    if (newText !== null && newText.trim() !== '') {
        task.text = newText.trim();
        saveTasks();
        renderTasks();
    }
}

// Delete task
function deleteTask(id) {
    if (confirm('Delete this task?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
}

// Update stats
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    statsElement.textContent = `${total} tasks • ${completed} completed`;
}

// Save to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Filter handling
function setFilter(filter) {
    currentFilter = filter;
    
    filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    renderTasks();
}

addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

taskList.addEventListener('click', (e) => {
    const id = parseInt(e.target.dataset.id);
    
    if (e.target.classList.contains('task-checkbox')) {
        toggleComplete(id);
    }
    
    if (e.target.classList.contains('btn-edit')) {
        editTask(id);
    }
    
    if (e.target.classList.contains('btn-delete')) {
        deleteTask(id);
    }
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

clearCompletedBtn.addEventListener('click', () => {
    if (confirm('Clear all completed tasks?')) {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }
});

// Initialize app
function init() {
    renderTasks();
}

init();