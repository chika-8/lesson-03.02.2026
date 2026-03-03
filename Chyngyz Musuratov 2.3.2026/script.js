const nameInput = document.querySelector('#name-input');
const saveBtn = document.querySelector('#save-name');
const title = document.querySelector('#welcome-title');
const addTaskBtn = document.querySelector('#add-task-btn');
const liveInput = document.querySelector('#search-input');
const taskParent = document.querySelector('#task-parent');
const registrationForm = document.querySelector('#registration-form');
const profileSection = document.querySelector('#profile-section');
const profileNameEl = document.querySelector('#profile-name');
const profileEmailEl = document.querySelector('#profile-email');
const logoutBtn = document.querySelector('#logout-btn');
//1 Сохранение и отображение имени пользователя (отдельный блок "Запомнить меня")
const savedName = localStorage.getItem('userName');
if (savedName) {
    title.textContent = `Привет, ${savedName}!`;
}

saveBtn.addEventListener('click', () => {
    const name = nameInput.value.trim();
    if (!name) return alert('Введите имя для запоминания.');
    localStorage.setItem('userName', name);
    title.textContent = `Привет, ${name}!`;
    nameInput.value = '';
});
//2-3 Обработка и валидация формы регистрации (включая сложность пароля)
const regForm = registrationForm;
const passwordMatchError = document.querySelector('#password-match-error');
const passwordComplexityError = document.querySelector('#password-complexity-error');

// Password complexity: min 8 chars, one digit, one uppercase, one special symbol
const passwordComplexityRegExp = /^(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;

function showProfile(userObj) {
    // Fill profile section and show it
    profileNameEl.textContent = userObj.username;
    profileEmailEl.textContent = userObj.email;
    profileSection.style.display = 'block';
    regForm.style.display = 'none';
}

// On load: if registrationData exists, show profile. If currentUserName exists, show greeting.
const savedRegistration = localStorage.getItem('registrationData');
const savedFirstName = localStorage.getItem('currentUserName');
if (savedFirstName) {
    title.textContent = `Привет, ${savedFirstName}!`;
}
if (savedRegistration) {
    try {
        const user = JSON.parse(savedRegistration);
        showProfile(user);
    } catch (e) {
        console.error('Ошибка при чтении registrationData:', e);
    }
} else {
    // Ensure form is visible if no registration data
    regForm.style.display = 'block';
}

regForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(regForm);
    const data = Object.fromEntries(formData.entries());

    // Passwords match
    if (data.password !== data.password2) {
        passwordMatchError.style.display = 'block';
        return;
    } else {
        passwordMatchError.style.display = 'none';
    }

    // Password complexity
    if (!passwordComplexityRegExp.test(data.password)) {
        passwordComplexityError.style.display = 'block';
        return;
    } else {
        passwordComplexityError.style.display = 'none';
    }

    // Email format
    const emailRegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegExp.test(data.email)) {
        alert('Пожалуйста, введите корректный email.');
        return;
    }

    // Save full user object
    const userObj = { username: data.username.trim(), email: data.email.trim(), password: data.password };
    localStorage.setItem('registrationData', JSON.stringify(userObj));

    // Save only first name under key 'currentUserName'
    const firstName = (userObj.username || '').trim().split(/\s+/)[0] || userObj.username;
    localStorage.setItem('currentUserName', firstName);

    // Update UI
    title.textContent = `Привет, ${firstName}!`;
    showProfile(userObj);
    alert('Регистрация успешно выполнена!');
});

//4 Валидация пароля в реальном времени (отмечаем сложность)
const passwordInput = document.querySelector('#password');
passwordInput.addEventListener('input', () => {
    if (!passwordComplexityRegExp.test(passwordInput.value)) {
        passwordInput.style.border = '2px solid red';
    } else {
        passwordInput.style.border = '2px solid green';
    }
});

// Logout behavior
logoutBtn.addEventListener('click', () => {
    // Remove all relevant keys
    localStorage.removeItem('registrationData');
    localStorage.removeItem('currentUserName');
    localStorage.removeItem('userName');
    localStorage.removeItem('tasksList');
    // Reload to reset UI
    location.reload();
});

// Task management with localStorage
function loadTasksFromStorage() {
    const savedTasks = localStorage.getItem('tasksList');
    if (savedTasks) {
        try {
            const tasks = JSON.parse(savedTasks);
            tasks.forEach(taskText => {
                addTaskToDOM(taskText);
            });
        } catch (e) {
            console.error('Ошибка при загрузке задач:', e);
        }
    }
}

function saveTasksToStorage() {
    const tasks = [];
    document.querySelectorAll('.task-item span').forEach(span => {
        tasks.push(span.textContent);
    });
    localStorage.setItem('tasksList', JSON.stringify(tasks));
}

function addTaskToDOM(taskText) {
    // Создаем новый элемент списка
    const newTaskItem = document.createElement('li');
    newTaskItem.className = 'task-item';
    newTaskItem.innerHTML = `
        <span>${taskText}</span>
        <div class="buttons-group">
            <button class="delete-btn"><span>Удалить</span></button>
        </div>
    `;
    
    // Добавляем в список
    taskParent.appendChild(newTaskItem);
    
    // Добавляем функцию удаления для новой кнопки
    const deleteBtn = newTaskItem.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => {
        newTaskItem.remove();
        saveTasksToStorage();
    });
}

function addNewTask() {
    const taskText = liveInput.value.trim();
    
    if (taskText === '') {
        alert('Пожалуйста, введите текст задачи!');
        return;
    }
    
    addTaskToDOM(taskText);
    
    // Очищаем инпут
    liveInput.value = '';
    
    // Сохраняем в localStorage
    saveTasksToStorage();
}

// Load tasks on page load
loadTasksFromStorage();

// Кнопка добавления задачи
addTaskBtn.addEventListener('click', addNewTask);

// Также добавляем задачу при нажатии Enter
liveInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        addNewTask();
    }
});

// Добавляем удаление для уже существующих задач
document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (event) => {
        event.target.closest('.task-item').remove();
    });
});