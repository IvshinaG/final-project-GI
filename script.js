// ===== КЛАСС ДЛЯ РАБОТЫ С API/DATA =====
class ApiService {
    constructor() {
        this.baseUrl = '';
    }

    async fetchMenu() {
        try {
            const response = await fetch('menu.json');
            if (!response.ok) {
                throw new Error('Ошибка загрузки меню');
            }
            return await response.json();
        } catch (error) {
            console.error('Ошибка загрузки меню:', error);
            return [];
        }
    }
}

// ===== КЛАСС ДЛЯ РАСЧЕТА ВРЕМЕНИ =====
class TimeCalculator {
    static calculateTotalTime(items) {
        if (items.length === 0) return 0;
        
        // Находим максимальное время приготовления среди всех блюд (исключая десерты/напитки с cookingTime: 0)
        const maxCookingTime = Math.max(...items.map(item => item.cookingTime || 0));
        
        // Добавляем фиксированные 5 минут на сборку/упаковку
        return maxCookingTime + 5;
    }
}

// ===== КЛАСС ДЛЯ РАБОТЫ С КОРЗИНОЙ =====
class Cart {
    constructor() {
        this.items = this.loadFromStorage();
        this.updateCartCount();
    }

    // Загрузка корзины из localStorage
    loadFromStorage() {
        const savedCart = localStorage.getItem('hearth-cart');
        return savedCart ? JSON.parse(savedCart) : [];
    }

    // Сохранение корзины в localStorage
    saveToStorage() {
        localStorage.setItem('hearth-cart', JSON.stringify(this.items));
    }

    // Обновление счетчика товаров в корзине
    updateCartCount() {
        const totalCount = this.items.reduce((sum, item) => sum + item.quantity, 0);
        const cartCountElement = document.getElementById('cart-count');
        
        cartCountElement.textContent = totalCount;
        
        if (totalCount > 0) {
            cartCountElement.classList.add('active');
            
            // Анимация "тряски" иконки корзины
            const cartButton = document.getElementById('cart-button');
            cartButton.classList.add('shake');
            setTimeout(() => {
                cartButton.classList.remove('shake');
            }, 300);
        } else {
            cartCountElement.classList.remove('active');
        }
    }

    // Добавление товара в корзину
    addItem(menuItem) {
        const existingItemIndex = this.items.findIndex(item => item.id === menuItem.id);
        
        if (existingItemIndex > -1) {
            // Если товар уже есть в корзине, увеличиваем количество
            this.items[existingItemIndex].quantity += 1;
        } else {
            // Если товара нет в корзине, добавляем его
            this.items.push({
                ...menuItem,
                quantity: 1
            });
        }
        
        this.saveToStorage();
        this.updateCartCount();
        this.renderCart();
    }

    // Удаление товара из корзины
    removeItem(itemId) {
        this.items = this.items.filter(item => item.id !== itemId);
        this.saveToStorage();
        this.updateCartCount();
        this.renderCart();
    }

    // Изменение количества товара
    updateQuantity(itemId, newQuantity) {
        if (newQuantity < 1) {
            this.removeItem(itemId);
            return;
        }
        
        const itemIndex = this.items.findIndex(item => item.id === itemId);
        if (itemIndex > -1) {
            this.items[itemIndex].quantity = newQuantity;
            this.saveToStorage();
            this.updateCartCount();
            this.renderCart();
        }
    }

    // Очистка корзины
    clear() {
        this.items = [];
        this.saveToStorage();
        this.updateCartCount();
        this.renderCart();
    }

    // Получение общей суммы заказа
    getTotalPrice() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    // Получение общего времени приготовления
    getTotalTime() {
        return TimeCalculator.calculateTotalTime(this.items);
    }

    // Отрисовка корзины
    renderCart() {
        const cartItemsElement = document.getElementById('cart-items');
        const cartEmptyElement = document.getElementById('cart-empty');
        const cartSummaryElement = document.getElementById('cart-summary');
        const cartTotalPriceElement = document.getElementById('cart-total-price');
        const cartTotalTimeElement = document.getElementById('cart-total-time');
        
        // Обновление итоговой суммы и времени
        cartTotalPriceElement.textContent = `${this.getTotalPrice()} ₽`;
        cartTotalTimeElement.textContent = `~${this.getTotalTime()} мин`;
        
        // Показ/скрытие элементов в зависимости от наличия товаров
        if (this.items.length === 0) {
            cartEmptyElement.style.display = 'block';
            cartItemsElement.style.display = 'none';
            cartSummaryElement.style.display = 'none';
            return;
        }
        
        cartEmptyElement.style.display = 'none';
        cartItemsElement.style.display = 'block';
        cartSummaryElement.style.display = 'block';
        
        // Очистка текущих элементов
        cartItemsElement.innerHTML = '';
        
        // Добавление товаров в корзину
        this.items.forEach(item => {
            const cartItemElement = document.createElement('div');
            cartItemElement.className = 'cart-item';
            cartItemElement.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.price} ₽ × ${item.quantity} = ${item.price * item.quantity} ₽</div>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-button decrease" data-id="${item.id}">-</button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button class="quantity-button increase" data-id="${item.id}">+</button>
                    <button class="remove-item-button" data-id="${item.id}" aria-label="Удалить">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            cartItemsElement.appendChild(cartItemElement);
        });
        
        // Обновление данных в форме заказа
        this.updateOrderForm();
    }

    // Обновление данных в форме заказа
    updateOrderForm() {
        const orderItemsCountElement = document.getElementById('order-items-count');
        const orderTotalPriceElement = document.getElementById('order-total-price');
        const orderTotalTimeElement = document.getElementById('order-total-time');
        
        const totalCount = this.items.reduce((sum, item) => sum + item.quantity, 0);
        
        orderItemsCountElement.textContent = totalCount;
        orderTotalPriceElement.textContent = `${this.getTotalPrice()} ₽`;
        orderTotalTimeElement.textContent = `~${this.getTotalTime()} мин`;
    }
}

// ===== КЛАСС ДЛЯ РАБОТЫ С МЕНЮ =====
class Menu {
    constructor(apiService, cart) {
        this.apiService = apiService;
        this.cart = cart;
        this.allMenuItems = [];
        this.filteredMenuItems = [];
        this.currentCategory = 'all';
        this.searchQuery = '';
    }

    // Инициализация меню
    async init() {
        this.allMenuItems = await this.apiService.fetchMenu();
        this.filteredMenuItems = [...this.allMenuItems];
        this.renderMenu();
        this.setupEventListeners();
    }

    // Отрисовка меню
    renderMenu() {
        const menuGrid = document.getElementById('menu-grid');
        
        if (this.filteredMenuItems.length === 0) {
            menuGrid.innerHTML = '<div class="no-results">По вашему запросу ничего не найдено</div>';
            return;
        }
        
        menuGrid.innerHTML = '';
        
        this.filteredMenuItems.forEach(item => {
            const menuItemElement = document.createElement('div');
            menuItemElement.className = 'menu-item';
            menuItemElement.innerHTML = `
                <div class="menu-item-image">
                    <img src="${item.image}" alt="${item.name}" loading="lazy">
                </div>
                <div class="menu-item-content">
                    <div class="menu-item-header">
                        <h3 class="menu-item-name">${item.name}</h3>
                        <div class="menu-item-price">${item.price} ₽</div>
                    </div>
                    <span class="menu-item-category">${item.category}</span>
                    <p class="menu-item-description">${item.description}</p>
                    <div class="menu-item-footer">
                        <div class="menu-item-weight">${item.weight}</div>
                        <div class="menu-item-time">
                            <i class="fas fa-clock"></i>
                            ${item.cookingTime > 0 ? `${item.cookingTime} мин` : 'Готово'}
                        </div>
                        <button class="add-to-cart-button" data-id="${item.id}">
                            <i class="fas fa-plus"></i> Добавить
                        </button>
                    </div>
                </div>
            `;
            
            menuGrid.appendChild(menuItemElement);
        });
        
        // Добавление обработчиков событий для кнопок "Добавить"
        document.querySelectorAll('.add-to-cart-button').forEach(button => {
            button.addEventListener('click', (e) => {
                const itemId = parseInt(e.target.closest('.add-to-cart-button').dataset.id);
                const menuItem = this.allMenuItems.find(item => item.id === itemId);
                
                if (menuItem) {
                    this.cart.addItem(menuItem);
                }
            });
        });
    }

    // Фильтрация по категории
    filterByCategory(category) {
        this.currentCategory = category;
        this.applyFilters();
    }

    // Поиск по названию
    searchByName(query) {
        this.searchQuery = query.toLowerCase().trim();
        this.applyFilters();
    }

    // Применение всех фильтров
    applyFilters() {
        this.filteredMenuItems = this.allMenuItems.filter(item => {
            // Фильтр по категории
            const categoryMatch = this.currentCategory === 'all' || item.category === this.currentCategory;
            
            // Фильтр по поисковому запросу
            const searchMatch = this.searchQuery === '' || item.name.toLowerCase().includes(this.searchQuery);
            
            return categoryMatch && searchMatch;
        });
        
        this.renderMenu();
    }

    // Настройка обработчиков событий
    setupEventListeners() {
        // Фильтры по категориям
        document.querySelectorAll('.filter-button').forEach(button => {
            button.addEventListener('click', (e) => {
                const category = e.target.dataset.category;
                
                // Обновление активной кнопки
                document.querySelectorAll('.filter-button').forEach(btn => {
                    btn.classList.remove('active');
                });
                e.target.classList.add('active');
                
                // Применение фильтра
                this.filterByCategory(category);
            });
        });
        
        // Поиск по меню
        const searchInput = document.getElementById('menu-search');
        let searchTimeout;
        
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.searchByName(e.target.value);
            }, 300);
        });
    }
}

// ===== КЛАСС ДЛЯ ОФОРМЛЕНИЯ ЗАКАЗА =====
class Order {
    constructor(cart) {
        this.cart = cart;
        this.orderNumber = this.generateOrderNumber();
    }

    // Генерация номера заказа
    generateOrderNumber() {
        return Math.floor(100 + Math.random() * 900);
    }

    // Оформление заказа
    placeOrder(orderData) {
        // В реальном приложении здесь был бы запрос к API
        console.log('Заказ оформлен:', {
            orderNumber: this.orderNumber,
            ...orderData,
            items: this.cart.items,
            totalPrice: this.cart.getTotalPrice(),
            totalTime: this.cart.getTotalTime()
        });
        
        // Обновление номера заказа для следующего заказа
        this.orderNumber = this.generateOrderNumber();
        
        // Очистка корзины
        this.cart.clear();
        
        // Возврат данных заказа для отображения подтверждения
        return {
            orderNumber: this.orderNumber,
            customerName: orderData.name,
            totalPrice: this.cart.getTotalPrice(),
            totalTime: this.cart.getTotalTime()
        };
    }
}

// ===== КЛАСС ДЛЯ УПРАВЛЕНИЯ МОДАЛЬНЫМИ ОКНАМИ =====
class ModalManager {
    constructor() {
        this.setupEventListeners();
    }

    // Открытие модального окна
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById(`${modalId}-overlay`);
        
        if (modal && overlay) {
            modal.classList.add('active');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden'; // Блокировка прокрутки страницы
        }
    }

    // Закрытие модального окна
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById(`${modalId}-overlay`);
        
        if (modal && overlay) {
            modal.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = ''; // Восстановление прокрутки страницы
        }
    }

    // Настройка обработчиков событий для модальных окон
    setupEventListeners() {
        // Открытие корзины
        document.getElementById('cart-button').addEventListener('click', () => {
            this.openModal('cart-modal');
        });
        
        // Закрытие корзины
        document.getElementById('cart-close').addEventListener('click', () => {
            this.closeModal('cart-modal');
        });
        
        document.getElementById('cart-modal-overlay').addEventListener('click', () => {
            this.closeModal('cart-modal');
        });
        
        // Открытие оформления заказа
        document.getElementById('order-button').addEventListener('click', () => {
            if (this.cart && this.cart.items.length > 0) {
                this.closeModal('cart-modal');
                setTimeout(() => {
                    this.openModal('order-modal');
                }, 300);
            }
        });
        
        // Закрытие оформления заказа
        document.getElementById('order-close').addEventListener('click', () => {
            this.closeModal('order-modal');
        });
        
        document.getElementById('order-modal-overlay').addEventListener('click', () => {
            this.closeModal('order-modal');
        });
        
        // Закрытие подтверждения заказа
        document.getElementById('confirmation-close').addEventListener('click', () => {
            this.closeModal('confirmation-modal');
        });
        
        document.getElementById('confirmation-button').addEventListener('click', () => {
            this.closeModal('confirmation-modal');
        });
        
        document.getElementById('confirmation-modal-overlay').addEventListener('click', () => {
            this.closeModal('confirmation-modal');
        });
        
        // Закрытие по клавише Esc
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal('cart-modal');
                this.closeModal('order-modal');
                this.closeModal('confirmation-modal');
            }
        });
    }
}

// ===== КЛАСС ДЛЯ УПРАВЛЕНИЯ МОБИЛЬНЫМ МЕНЮ =====
class MobileMenuManager {
    constructor() {
        this.setupEventListeners();
    }

    // Настройка обработчиков событий для мобильного меню
    setupEventListeners() {
        const mobileMenuButton = document.getElementById('mobile-menu-button');
        const mobileMenuClose = document.getElementById('mobile-menu-close');
        const mobileMenu = document.getElementById('mobile-menu');
        const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
        
        // Открытие мобильного меню
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
        
        // Закрытие мобильного меню
        mobileMenuClose.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
        
        // Закрытие при клике на ссылку
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
        
        // Закрытие при клике вне меню
        mobileMenu.addEventListener('click', (e) => {
            if (e.target === mobileMenu) {
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
}

// ===== ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ =====
document.addEventListener('DOMContentLoaded', () => {
    // Инициализация сервисов
    const apiService = new ApiService();
    const cart = new Cart();
    const menu = new Menu(apiService, cart);
    const order = new Order(cart);
    const modalManager = new ModalManager();
    const mobileMenuManager = new MobileMenuManager();
    
    // Инициализация меню
    menu.init();
    
    // Отрисовка корзины при загрузке
    cart.renderCart();
    
    // Обработчики событий для корзины (делегирование событий)
    document.addEventListener('click', (e) => {
        // Увеличение количества товара
        if (e.target.closest('.increase')) {
            const itemId = parseInt(e.target.closest('.increase').dataset.id);
            const currentItem = cart.items.find(item => item.id === itemId);
            
            if (currentItem) {
                cart.updateQuantity(itemId, currentItem.quantity + 1);
            }
        }
        
        // Уменьшение количества товара
        if (e.target.closest('.decrease')) {
            const itemId = parseInt(e.target.closest('.decrease').dataset.id);
            const currentItem = cart.items.find(item => item.id === itemId);
            
            if (currentItem) {
                cart.updateQuantity(itemId, currentItem.quantity - 1);
            }
        }
        
        // Удаление товара
        if (e.target.closest('.remove-item-button')) {
            const itemId = parseInt(e.target.closest('.remove-item-button').dataset.id);
            cart.removeItem(itemId);
        }
    });
    
    // Обработка формы заказа
    const orderForm = document.getElementById('order-form');
    
    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Валидация формы
        const name = document.getElementById('order-name').value.trim();
        const phone = document.getElementById('order-phone').value.trim();
        const address = document.getElementById('order-address').value.trim();
        const comment = document.getElementById('order-comment').value.trim();
        
        if (!name || !phone || !address) {
            alert('Пожалуйста, заполните все обязательные поля');
            return;
        }
        
        // Формирование данных заказа
        const orderData = {
            name,
            phone,
            address,
            comment: comment || 'Нет комментария'
        };
        
        // Оформление заказа
        const orderResult = order.placeOrder(orderData);
        
        // Расчет времени готовности
        const now = new Date();
        const readyTime = new Date(now.getTime() + cart.getTotalTime() * 60000);
        const readyTimeString = readyTime.toLocaleTimeString('ru-RU', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        // Обновление данных в окне подтверждения
        document.getElementById('confirmation-number').textContent = `#${orderResult.orderNumber}`;
        document.getElementById('confirmation-price').textContent = `${orderResult.totalPrice} ₽`;
        document.getElementById('confirmation-time').textContent = `~${orderResult.totalTime} мин`;
        
        document.getElementById('confirmation-message').innerHTML = `
            Спасибо, ${orderResult.customerName}!<br>
            Заказ #${orderResult.orderNumber} начали готовить.<br>
            Будет готов к ${readyTimeString} (примерно через ${orderResult.totalTime} минут).
        `;
        
        // Закрытие формы и открытие подтверждения
        modalManager.closeModal('order-modal');
        setTimeout(() => {
            modalManager.openModal('confirmation-modal');
        }, 300);
        
        // Сброс формы
        orderForm.reset();
    });
    
    // Плавная прокрутка для якорных ссылок
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Обновление активного пункта навигации при прокрутке
    window.addEventListener('scroll', () => {
        const sections = document.querySelectorAll('section[id]');
        const scrollPosition = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
    
    // Добавление стиля для анимации тряски иконки корзины
    const style = document.createElement('style');
    style.textContent = `
        .shake {
            animation: shake 0.3s ease-in-out;
        }
        
        @keyframes shake {
            0% { transform: rotate(0deg); }
            25% { transform: rotate(-10deg); }
            50% { transform: rotate(10deg); }
            75% { transform: rotate(-5deg); }
            100% { transform: rotate(0deg); }
        }
    `;
    document.head.appendChild(style);
});