// Хранилище данных
const Storage = {
    get: (key, def = null) => {
        try { return JSON.parse(localStorage.getItem(key)) || def; }
        catch { return def; }
    },
    set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
    remove: (key) => localStorage.removeItem(key)
};

// Текущая сессия
const Session = {
    isLoggedIn: () => !!Storage.get('currentUser'),
    getUser: () => Storage.get('currentUser'),
    login: (user) => Storage.set('currentUser', { id: user.id, login: user.login, fullName: user.fullName || user.full_name }),
    logout: () => Storage.remove('currentUser')
};

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initMobileMenu();
    updateHeader();
    checkAuth();
    initForms();
    initProtectedLinks();
    loadRequestsPage();
    loadCreateRequestPage();
});

// Кастомный курсор
function initCursor() {
    const cursor = document.querySelector('.custom-cursor');
    if (!cursor) return;
    
    let mouseX = 0, mouseY = 0, cursorX = 0, cursorY = 0;
    
    document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });
    
    function animate() {
        cursorX += (mouseX - cursorX) * 0.15;
        cursorY += (mouseY - cursorY) * 0.15;
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
        requestAnimationFrame(animate);
    }
    animate();
    
    document.querySelectorAll('a, button, input, select, textarea, .feature-card').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
}

// Мобильное меню
function initMobileMenu() {
    const toggle = document.getElementById('menuToggle');
    const menu = document.getElementById('verticalMenu');
    if (!toggle || !menu) return;
    
    toggle.addEventListener('click', () => menu.classList.toggle('active'));
    
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => menu.classList.remove('active'));
    });
}

// Обновление шапки
function updateHeader() {
    const panel = document.getElementById('userPanel');
    if (!panel) return;
    
    const user = Session.getUser();
    if (user) {
        panel.innerHTML = `
            <span class="user-greeting">Здравствуйте, ${user.fullName || user.login}</span>
            <button class="btn btn--outline" onclick="Session.logout(); window.location.href='index.html'">Выход</button>
        `;
    } else {
        panel.innerHTML = `
            <a href="login.html" class="btn btn--outline">Вход</a>
            <a href="register.html" class="btn btn--primary">Регистрация</a>
        `;
    }
}

// Проверка авторизации
function checkAuth() {
    const page = window.location.pathname.split('/').pop();
    const protectedPages = ['requests.html', 'create-request.html'];
    const authPages = ['login.html', 'register.html'];
    
    if (protectedPages.includes(page) && !Session.isLoggedIn()) {
        window.location.href = 'index.html?auth=required';
    }
    
    if (authPages.includes(page) && Session.isLoggedIn()) {
        window.location.href = 'requests.html';
    }
}

// Защита ссылок
function initProtectedLinks() {
    if (Session.isLoggedIn()) return;
    
    document.querySelectorAll('.protected-link').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            alert('Для доступа к курсам необходимо авторизоваться');
            window.location.href = 'login.html';
        });
    });
}

// Форма регистрации
function initForms() {
    const regForm = document.getElementById('registerForm');
    if (regForm) {
        regForm.addEventListener('submit', e => {
            e.preventDefault();
            
            const login = document.getElementById('login').value.trim();
            const password = document.getElementById('password').value;
            const passwordConfirm = document.getElementById('password_confirm').value;
            const fullName = document.getElementById('full_name').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const email = document.getElementById('email').value.trim();
            
            let hasError = false;
            
            if (!login || login.length < 3) { showFieldError('login', 'Логин должен быть не менее 3 символов'); hasError = true; }
            if (!password || password.length < 6) { showFieldError('password', 'Пароль должен быть не менее 6 символов'); hasError = true; }
            if (password !== passwordConfirm) { showFieldError('password_confirm', 'Пароли не совпадают'); hasError = true; }
            if (!fullName) { showFieldError('full_name', 'ФИО обязательно'); hasError = true; }
            if (!phone) { showFieldError('phone', 'Телефон обязателен'); hasError = true; }
            if (!email || !email.includes('@')) { showFieldError('email', 'Некорректный Email'); hasError = true; }
            
            if (hasError) return;
            
            const users = Storage.get('users', []);
            if (users.find(u => u.login === login)) {
                showFieldError('login', 'Логин уже занят');
                return;
            }
            
            const newUser = { id: Date.now(), login, password, fullName, phone, email };
            users.push(newUser);
            Storage.set('users', users);
            
            window.location.href = 'login.html?registered=success';
        });
    }
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('registered') === 'success') {
            const msg = document.getElementById('successMessage');
            if (msg) { msg.textContent = '✅ Регистрация успешна! Теперь вы можете войти.'; msg.style.display = 'block'; }
        }
        
        loginForm.addEventListener('submit', e => {
            e.preventDefault();
            
            const login = document.getElementById('login').value.trim();
            const password = document.getElementById('password').value;
            
            if (!login) { showFieldError('login', 'Введите логин'); return; }
            if (!password) { showFieldError('password', 'Введите пароль'); return; }
            
            const users = Storage.get('users', []);
            const user = users.find(u => u.login === login && u.password === password);
            
            if (user) {
                Session.login(user);
                window.location.href = 'requests.html';
            } else {
                document.getElementById('formError').textContent = 'Неверный логин или пароль';
                document.getElementById('formError').style.display = 'block';
            }
        });
    }
}

function showFieldError(fieldId, message) {
    const group = document.getElementById(fieldId + 'Group');
    const error = document.getElementById(fieldId + 'Error');
    if (group) group.classList.add('has-error');
    if (error) error.textContent = message;
}

// Страница "Мои курсы"
function loadRequestsPage() {
    const container = document.getElementById('requestsContainer');
    if (!container) return;
    
    if (!Session.isLoggedIn()) return;
    
    const user = Session.getUser();
    const requests = Storage.get('requests', []).filter(r => r.userId === user.id).reverse();
    
    if (requests.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state__icon">📚</div>
                <h3>У вас пока нет записей на курсы</h3>
                <p>Выберите интересующий курс и начните обучение</p>
                <a href="create-request.html" class="btn btn--primary">Выбрать курс</a>
            </div>
        `;
        return;
    }
    
    const courseNames = {
        'consultation': '📊 Личный бюджет',
        'budget': '💳 Кредиты',
        'credit': '📈 Инвестиции',
        'other': '💰 Налоги',
        'security': '🛡️ Безопасность',
        'banking': '🏦 Банки'
    };
    
    const statusNames = { 'new': 'Новая', 'processing': 'В обработке', 'completed': 'Пройден' };
    
    let html = `<table class="requests-table"><thead><tr><th>Курс</th><th>Дата</th><th>Формат</th><th>Статус</th></tr></thead><tbody>`;
    
    requests.forEach(r => {
        const date = new Date(r.desiredDate).toLocaleString('ru-RU');
        const format = r.paymentType === 'online' ? '💻 Онлайн' : '🏫 Очно';
        const statusClass = r.status === 'new' ? 'badge--new' : r.status === 'completed' ? 'badge--completed' : 'badge--processing';
        
        html += `<tr>
            <td><strong>${courseNames[r.serviceType] || r.serviceType}</strong></td>
            <td>${date}</td>
            <td>${format}</td>
            <td><span class="badge ${statusClass}">${statusNames[r.status] || r.status}</span></td>
        </tr>`;
    });
    
    html += `</tbody></table>`;
    container.innerHTML = html;
}

// Страница создания заявки
function loadCreateRequestPage() {
    const form = document.getElementById('requestForm');
    if (!form) return;
    
    if (!Session.isLoggedIn()) return;
    
    const user = Session.getUser();
    const users = Storage.get('users', []);
    const userData = users.find(u => u.id === user.id);
    
    if (userData) {
        document.getElementById('contact_data').value = `${userData.phone}, ${userData.email}`;
    }
    
    const dateInput = document.getElementById('desired_date');
    if (dateInput) {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        dateInput.min = now.toISOString().slice(0, 16);
    }
    
    form.addEventListener('submit', e => {
        e.preventDefault();
        
        const address = document.getElementById('address').value.trim();
        const contact = document.getElementById('contact_data').value.trim();
        const date = document.getElementById('desired_date').value;
        const service = document.getElementById('service_type').value;
        const payment = document.querySelector('input[name="payment_type"]:checked')?.value;
        
        let hasError = false;
        if (!address) { showFieldError('address', 'Введите адрес'); hasError = true; }
        if (!contact) { showFieldError('contact', 'Введите контакты'); hasError = true; }
        if (!date) { showFieldError('date', 'Выберите дату'); hasError = true; }
        if (!service) { showFieldError('service', 'Выберите курс'); hasError = true; }
        if (!payment) { showFieldError('payment', 'Выберите формат'); hasError = true; }
        
        if (hasError) return;
        
        const requests = Storage.get('requests', []);
        requests.push({
            id: Date.now(),
            userId: user.id,
            address, contactData: contact, desiredDate: date,
            serviceType: service, paymentType: payment,
            status: 'new', createdAt: new Date().toISOString()
        });
        Storage.set('requests', requests);
        
        alert('Вы успешно записаны на курс!');
        window.location.href = 'requests.html';
    });
}

window.Session = Session;