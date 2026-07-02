const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');

// 从 localStorage 加载数据，如果没有则初始化为空数组
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let editingId = null; // 记录当前正在编辑的 todo ID

// 保存到 localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 核心渲染函数，负责根据状态重绘整个列表
function renderTodos() {
    todoList.innerHTML = '';
    
    if (todos.length === 0) {
        todoList.innerHTML = '<li class="empty-state">暂无待办事项，快去添加吧！</li>';
        return;
    }

    todos.forEach(todo => {
        const li = document.createElement('li');
        if (todo.completed) {
            li.classList.add('completed');
        }

        if (editingId === todo.id) {
            // 渲染：编辑状态
            li.innerHTML = `
                <input type="text" class="edit-input" id="edit-input-${todo.id}" value="${todo.text}">
                <div class="actions">
                    <button class="icon-btn save-btn" onclick="saveEdit(${todo.id})">保存</button>
                    <button class="icon-btn cancel-btn" onclick="cancelEdit()">取消</button>
                </div>
            `;
        } else {
            // 渲染：普通状态
            li.innerHTML = `
                <div class="todo-content">
                    <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleComplete(${todo.id})">
                    <span class="text">${todo.text}</span>
                </div>
                <div class="actions">
                    <button class="icon-btn edit-btn" onclick="startEdit(${todo.id})">编辑</button>
                    <button class="icon-btn delete-btn" onclick="deleteTodo(${todo.id})">删除</button>
                </div>
            `;
        }
        todoList.appendChild(li);
    });
}

// 添加 Todo
function addTodo() {
    const text = todoInput.value.trim();
    if (text !== '') {
        const newTodo = {
            id: Date.now(), // 用时间戳作为唯一ID
            text: text,
            completed: false
        };
        todos.unshift(newTodo); // 新任务添加到最前面
        todoInput.value = '';
        saveTodos();
        renderTodos();
    }
}

// 删除 Todo
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
}

// 切换完成状态
function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// 进入编辑模式
function startEdit(id) {
    editingId = id;
    renderTodos();
    // 自动聚焦到输入框，并将光标移至末尾
    setTimeout(() => {
        const input = document.getElementById(`edit-input-${id}`);
        if (input) {
            input.focus();
            input.selectionStart = input.value.length;
        }
    }, 0);
}

// 保存编辑内容
function saveEdit(id) {
    const input = document.getElementById(`edit-input-${id}`);
    const newText = input.value.trim();
    
    if (newText !== '') {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.text = newText;
            saveTodos();
        }
    }
    editingId = null;
    renderTodos();
}

// 取消编辑
function cancelEdit() {
    editingId = null;
    renderTodos();
}

// 事件监听：点击按钮或按回车键添加
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTodo();
    }
});

// 使用事件委托处理编辑输入框里的回车保存
todoList.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && e.target.classList.contains('edit-input')) {
        const id = parseInt(e.target.id.replace('edit-input-', ''));
        saveEdit(id);
    }
});

// 初始化首次渲染
renderTodos();