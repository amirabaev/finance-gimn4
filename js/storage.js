// Работа с LocalStorage (вместо базы данных)

const Storage = {
    // Сохранить данные
    set: function(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    
    // Получить данные
    get: function(key, defaultValue = null) {
        const value = localStorage.getItem(key);
        if (value === null) return defaultValue;
        try {
            return JSON.parse(value);
        } catch {
            return value;
        }
    },
    
    // Удалить данные
    remove: function(key) {
        localStorage.removeItem(key);
    },
    
    // Очистить всё
    clear: function() {
        localStorage.clear();
    }
};

// Управление пользователями
const UserStorage = {
    // Получить всех пользователей
    getAll: function() {
        return Storage.get('users', []);
    },
    
    // Найти пользователя по логину
    findByLogin: function(login) {
        const users = this.getAll();
        return users.find(u => u.login === login);
    },
    
    // Найти пользователя по ID
    findById: function(id) {
        const users = this.getAll();
        return users.find(u => u.id === id);
    },
    
    // Создать нового пользователя
    create: function(userData) {
        const users = this.getAll();
        const newUser = {
            id: Date.now(), // простой способ генерации ID
            ...userData,
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        Storage.set('users', users);
        return newUser;
    },
    
    // Проверить пароль
    verifyPassword: function(login, password) {
        const user = this.findByLogin(login);
        return user && user.password === password;
    }
};

// Управление заявками
const RequestStorage = {
    // Получить все заявки
    getAll: function() {
        return Storage.get('requests', []);
    },
    
    // Получить заявки пользователя
    getByUserId: function(userId) {
        const requests = this.getAll();
        return requests.filter(r => r.userId === userId).sort((a, b) => {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
    },
    
    // Создать новую заявку
    create: function(requestData) {
        const requests = this.getAll();
        const newRequest = {
            id: Date.now(),
            ...requestData,
            status: 'new',
            createdAt: new Date().toISOString()
        };
        requests.push(newRequest);
        Storage.set('requests', requests);
        return newRequest;
    },
    
    // Получить текст типа услуги
    getServiceTypeText: function(type) {
        const types = {
    'consultation': 'Личный бюджет и планирование',
    'budget': 'Кредиты: как брать и не переплачивать',
    'credit': 'Инвестиции для начинающих',
    'other': 'Налоги и налоговые вычеты',
    'security': 'Финансовая безопасность',
    'banking': 'Банковские продукты'
};
        return types[type] || type;
    },
    
    // Получить текст типа оплаты
    getPaymentTypeText: function(type) {
        return type === 'cash' ? 'Наличные' : 'Банковская карта';
    },
    
    // Получить текст статуса
    getStatusText: function(status) {
        const statuses = {
            'new': 'Новая',
            'processing': 'В обработке',
            'completed': 'Выполнена',
            'cancelled': 'Отменена'
        };
        return statuses[status] || status;
    },
    
    // Получить класс для бейджа статуса
    getStatusClass: function(status) {
        const classes = {
            'new': 'badge--new',
            'processing': 'badge--processing',
            'completed': 'badge--completed',
            'cancelled': ''
        };
        return classes[status] || '';
    }
};

// Управление текущей сессией
const Session = {
    // Войти в систему
    login: function(user) {
        Storage.set('currentUser', {
            id: user.id,
            login: user.login,
            fullName: user.fullName || user.full_name
        });
    },
    
    // Выйти из системы
    logout: function() {
        Storage.remove('currentUser');
    },
    
    // Проверить, авторизован ли пользователь
    isLoggedIn: function() {
        return Storage.get('currentUser') !== null;
    },
    
    // Получить текущего пользователя
    getCurrentUser: function() {
        return Storage.get('currentUser');
    },
    
    // Получить ID текущего пользователя
    getCurrentUserId: function() {
        const user = this.getCurrentUser();
        return user ? user.id : null;
    },
    
    // Получить имя текущего пользователя
    getCurrentUserName: function() {
        const user = this.getCurrentUser();
        return user ? user.fullName : null;
    }
};