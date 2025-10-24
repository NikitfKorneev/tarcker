class HabitTracker {
    constructor() {
        this.currentDate = new Date();
        this.displayDate = new Date();
        this.habits = this.loadHabits();
        this.selectedHabitId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderHabits();
        this.renderCalendar();
        this.updateStats();
    }

    setupEventListeners() {
        // Навигация по месяцам
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.displayDate.setMonth(this.displayDate.getMonth() - 1);
            this.renderCalendar();
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            this.displayDate.setMonth(this.displayDate.getMonth() + 1);
            this.renderCalendar();
        });

        // Кнопки управления
        document.getElementById('resetBtn').addEventListener('click', () => {
            if (confirm('Вы уверены, что хотите сбросить весь прогресс? Это действие нельзя отменить.')) {
                this.resetProgress();
            }
        });

        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        // Модальное окно для привычек
        document.getElementById('addHabitBtn').addEventListener('click', () => {
            this.showModal();
        });

        document.getElementById('closeModal').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('saveHabitBtn').addEventListener('click', () => {
            this.saveHabit();
        });

        // Закрытие модального окна при клике вне его
        document.getElementById('habitModal').addEventListener('click', (e) => {
            if (e.target.id === 'habitModal') {
                this.hideModal();
            }
        });

        // Telegram уведомления
        document.getElementById('telegramBtn').addEventListener('click', () => {
            this.showTelegramModal();
        });

        document.getElementById('closeTelegramModal').addEventListener('click', () => {
            this.hideTelegramModal();
        });

        document.getElementById('cancelTelegramBtn').addEventListener('click', () => {
            this.hideTelegramModal();
        });

        document.getElementById('getChatIdBtn').addEventListener('click', () => {
            this.getChatId();
        });

        document.getElementById('saveTelegramBtn').addEventListener('click', () => {
            this.saveTelegramSettings();
        });

        // Закрытие Telegram модального окна при клике вне его
        document.getElementById('telegramModal').addEventListener('click', (e) => {
            if (e.target.id === 'telegramModal') {
                this.hideTelegramModal();
            }
        });

        // Загружаем настройки Telegram
        this.loadTelegramSettings();
        
        // Запускаем таймер уведомлений
        this.startNotificationTimer();
    }

    showModal() {
        document.getElementById('habitModal').classList.add('show');
        document.getElementById('habitName').focus();
    }

    hideModal() {
        document.getElementById('habitModal').classList.remove('show');
        this.clearModalForm();
    }

    clearModalForm() {
        document.getElementById('habitName').value = '';
        document.getElementById('habitDescription').value = '';
        document.getElementById('color1').checked = true;
    }

    saveHabit() {
        const name = document.getElementById('habitName').value.trim();
        const description = document.getElementById('habitDescription').value.trim();
        const color = document.querySelector('input[name="habitColor"]:checked').value;

        if (!name) {
            alert('Пожалуйста, введите название привычки');
            return;
        }

        const habit = {
            id: Date.now().toString(),
            name: name,
            description: description,
            color: color,
            completedDays: [],
            createdAt: new Date().toISOString()
        };

        this.habits.push(habit);
        this.saveHabits();
        this.renderHabits();
        this.hideModal();
    }

    renderHabits() {
        const habitsList = document.getElementById('habitsList');
        habitsList.innerHTML = '';

        if (this.habits.length === 0) {
            habitsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-plus-circle"></i>
                    <h3>У вас пока нет привычек</h3>
                    <p>Нажмите "Добавить привычку" чтобы начать отслеживать свои привычки</p>
                </div>
            `;
            return;
        }

        this.habits.forEach(habit => {
            const habitCard = document.createElement('div');
            habitCard.className = 'habit-card';
            habitCard.style.borderLeftColor = habit.color;
            habitCard.dataset.habitId = habit.id; // Добавляем ID для быстрого обновления
            
            if (this.selectedHabitId === habit.id) {
                habitCard.classList.add('selected');
            }

            const totalDays = habit.completedDays.length;
            const currentStreak = this.calculateCurrentStreak(habit.completedDays);
            const longestStreak = this.calculateLongestStreak(habit.completedDays);

            habitCard.innerHTML = `
                <div class="habit-header">
                    <h3 class="habit-title">${habit.name}</h3>
                    <div class="habit-actions">
                        <button class="habit-action-btn" onclick="habitTracker.selectHabit('${habit.id}')" title="Выбрать">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="habit-action-btn" onclick="habitTracker.deleteHabit('${habit.id}')" title="Удалить">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                ${habit.description ? `<div class="habit-description">${habit.description}</div>` : ''}
                <div class="habit-stats">
                    <div class="habit-stat">
                        <i class="fas fa-calendar"></i>
                        <span class="habit-total-days">${totalDays} дней</span>
                    </div>
                    <div class="habit-stat">
                        <i class="fas fa-fire"></i>
                        <span class="habit-current-streak">Серия: ${currentStreak}</span>
                    </div>
                    <div class="habit-stat">
                        <i class="fas fa-trophy"></i>
                        <span class="habit-longest-streak">Лучшая: ${longestStreak}</span>
                    </div>
                </div>
            `;

            habitCard.addEventListener('click', (e) => {
                if (!e.target.closest('.habit-actions')) {
                    this.selectHabit(habit.id);
                }
            });

            habitsList.appendChild(habitCard);
        });
    }

    selectHabit(habitId) {
        this.selectedHabitId = habitId;
        this.renderHabits();
        this.renderCalendar();
        this.updateStats();
    }

    deleteHabit(habitId) {
        if (confirm('Вы уверены, что хотите удалить эту привычку? Это действие нельзя отменить.')) {
            this.habits = this.habits.filter(habit => habit.id !== habitId);
            if (this.selectedHabitId === habitId) {
                this.selectedHabitId = this.habits.length > 0 ? this.habits[0].id : null;
            }
            this.saveHabits();
            this.renderHabits();
            this.renderCalendar();
            this.updateStats();
        }
    }

    renderCalendar() {
        const calendarDays = document.getElementById('calendarDays');
        const currentMonthElement = document.getElementById('currentMonth');
        
        // Обновляем заголовок месяца
        const monthNames = [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ];
        currentMonthElement.textContent = `${monthNames[this.displayDate.getMonth()]} ${this.displayDate.getFullYear()}`;

        // Очищаем календарь
        calendarDays.innerHTML = '';

        if (!this.selectedHabitId) {
            calendarDays.innerHTML = `
                <div class="no-habit-selected">
                    <i class="fas fa-calendar-alt"></i>
                    <p>Выберите привычку для отслеживания</p>
                </div>
            `;
            return;
        }

        // Получаем первый день месяца и количество дней
        const firstDay = new Date(this.displayDate.getFullYear(), this.displayDate.getMonth(), 1);
        const lastDay = new Date(this.displayDate.getFullYear(), this.displayDate.getMonth() + 1, 0);
        const daysInMonth = lastDay.getDate();
        
        // Получаем день недели первого дня (0 = воскресенье, 1 = понедельник, и т.д.)
        let firstDayOfWeek = firstDay.getDay();
        if (firstDayOfWeek === 0) firstDayOfWeek = 7; // Преобразуем воскресенье в 7
        
        // Добавляем пустые ячейки для дней предыдущего месяца
        for (let i = 1; i < firstDayOfWeek; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day other-month';
            calendarDays.appendChild(emptyDay);
        }

        // Добавляем дни текущего месяца
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = day;
            
            const currentDateString = this.formatDate(new Date(this.displayDate.getFullYear(), this.displayDate.getMonth(), day));
            const todayString = this.formatDate(this.currentDate);
            
            // Проверяем, является ли день сегодняшним
            if (currentDateString === todayString) {
                dayElement.classList.add('today');
            }
            
            // Проверяем, отмечен ли день как выполненный для выбранной привычки
            const selectedHabit = this.habits.find(h => h.id === this.selectedHabitId);
            if (selectedHabit && selectedHabit.completedDays.includes(currentDateString)) {
                dayElement.classList.add('completed');
                dayElement.style.background = `linear-gradient(135deg, ${selectedHabit.color} 0%, ${this.adjustColor(selectedHabit.color, -20)} 100%)`;
            }
            
            // Добавляем атрибут data-date для быстрого поиска
            dayElement.dataset.date = currentDateString;
            
            // Добавляем обработчик клика
            dayElement.addEventListener('click', () => {
                this.toggleDay(currentDateString);
            });
            
            calendarDays.appendChild(dayElement);
        }
    }

    toggleDay(dateString) {
        if (!this.selectedHabitId) return;

        const habit = this.habits.find(h => h.id === this.selectedHabitId);
        if (!habit) return;

        const index = habit.completedDays.indexOf(dateString);
        
        // Мгновенная обратная связь
        const dayElement = document.querySelector(`[data-date="${dateString}"]`);
        if (dayElement) {
            dayElement.style.transform = 'scale(0.9)';
            setTimeout(() => {
                dayElement.style.transform = 'scale(1)';
            }, 100);
        }
        
        if (index === -1) {
            // Добавляем день
            habit.completedDays.push(dateString);
            habit.completedDays.sort(); // Сортируем для правильного порядка
        } else {
            // Удаляем день
            habit.completedDays.splice(index, 1);
        }
        
        // Мгновенно обновляем все данные
        this.saveHabits();
        this.renderCalendar();
        this.updateStats();
        this.updateHabitCardStats(habit.id); // Быстро обновляем статистику в карточке
    }

    updateHabitCardStats(habitId) {
        const habitCard = document.querySelector(`[data-habit-id="${habitId}"]`);
        if (!habitCard) return;

        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;

        const totalDays = habit.completedDays.length;
        const currentStreak = this.calculateCurrentStreak(habit.completedDays);
        const longestStreak = this.calculateLongestStreak(habit.completedDays);



        // Обновляем статистику с анимацией
        const totalDaysElement = habitCard.querySelector('.habit-total-days');
        const currentStreakElement = habitCard.querySelector('.habit-current-streak');
        const longestStreakElement = habitCard.querySelector('.habit-longest-streak');

        if (totalDaysElement) {
            this.updateHabitStatElement(totalDaysElement, `${totalDays} дней`);
        }
        if (currentStreakElement) {
            this.updateHabitStatElement(currentStreakElement, `Серия: ${currentStreak}`);
        }
        if (longestStreakElement) {
            this.updateHabitStatElement(longestStreakElement, `Лучшая: ${longestStreak}`);
        }
    }

    updateHabitStatElement(element, newValue) {
        const oldValue = element.textContent;
        if (oldValue !== newValue) {
            element.style.transform = 'scale(1.05)';
            element.style.color = '#4facfe';
            element.textContent = newValue;
            
            setTimeout(() => {
                element.style.transform = 'scale(1)';
                element.style.color = '';
            }, 200);
        }
    }

    updateStats() {
        if (!this.selectedHabitId) {
            this.updateStatElement('totalDays', '0');
            this.updateStatElement('currentStreak', '0');
            this.updateStatElement('longestStreak', '0');
            return;
        }

        const habit = this.habits.find(h => h.id === this.selectedHabitId);
        if (!habit) return;

        const totalDays = habit.completedDays.length;
        const currentStreak = this.calculateCurrentStreak(habit.completedDays);
        const longestStreak = this.calculateLongestStreak(habit.completedDays);
        

        
        this.updateStatElement('totalDays', totalDays);
        this.updateStatElement('currentStreak', currentStreak);
        this.updateStatElement('longestStreak', longestStreak);
    }

    updateStatElement(elementId, newValue) {
        const element = document.getElementById(elementId);
        const oldValue = parseInt(element.textContent) || 0;
        const newValueInt = parseInt(newValue) || 0;
        
        // Добавляем анимацию изменения
        element.style.transform = 'scale(1.1)';
        element.style.color = newValueInt > oldValue ? '#4facfe' : '#f5576c';
        
        element.textContent = newValue;
        
        // Возвращаем нормальное состояние через 300мс
        setTimeout(() => {
            element.style.transform = 'scale(1)';
            element.style.color = '';
        }, 300);
    }

    calculateCurrentStreak(completedDays) {
        if (completedDays.length === 0) return 0;
        
        const today = this.formatDate(this.currentDate);
        
        // Если сегодняшний день не отмечен, серия = 0
        if (!completedDays.includes(today)) {
            return 0;
        }
        
        let streak = 0;
        let currentDate = new Date(this.currentDate);
        
        // Проверяем дни начиная с сегодня
        for (let i = 0; i < 365; i++) { // Максимум год назад
            const dateString = this.formatDate(currentDate);
            
            if (completedDays.includes(dateString)) {
                streak++;
            } else {
                break;
            }
            
            // Переходим к предыдущему дню
            currentDate.setDate(currentDate.getDate() - 1);
        }
        
        return streak;
    }

    calculateLongestStreak(completedDays) {
        if (completedDays.length === 0) return 0;
        
        let longestStreak = 0;
        let currentStreak = 0;
        let previousDate = null;
        
        for (let i = 0; i < completedDays.length; i++) {
            const currentDate = new Date(completedDays[i]);
            
            if (previousDate === null) {
                currentStreak = 1;
            } else {
                const diffTime = currentDate - previousDate;
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                if (diffDays === 1) {
                    currentStreak++;
                } else {
                    longestStreak = Math.max(longestStreak, currentStreak);
                    currentStreak = 1;
                }
            }
            
            previousDate = currentDate;
        }
        
        longestStreak = Math.max(longestStreak, currentStreak);
        return longestStreak;
    }

    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    adjustColor(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
        const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
        const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    saveHabits() {
        localStorage.setItem('habitTrackerHabits', JSON.stringify(this.habits));
    }

    loadHabits() {
        const saved = localStorage.getItem('habitTrackerHabits');
        return saved ? JSON.parse(saved) : [];
    }

    resetProgress() {
        if (this.selectedHabitId) {
            const habit = this.habits.find(h => h.id === this.selectedHabitId);
            if (habit) {
                habit.completedDays = [];
                this.saveHabits();
                this.renderCalendar();
                this.updateStats();
            }
        } else {
            this.habits.forEach(habit => {
                habit.completedDays = [];
            });
            this.saveHabits();
            this.renderCalendar();
            this.updateStats();
        }
    }

    exportData() {
        const data = {
            habits: this.habits,
            selectedHabitId: this.selectedHabitId,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `habit-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Telegram методы
    showTelegramModal() {
        document.getElementById('telegramModal').classList.add('show');
        this.loadTelegramSettings();
    }

    hideTelegramModal() {
        document.getElementById('telegramModal').classList.remove('show');
    }

    loadTelegramSettings() {
        const settings = this.getTelegramSettings();
        document.getElementById('botToken').value = settings.botToken || '';
        document.getElementById('chatId').value = settings.chatId || '';
        document.getElementById('notificationInterval').value = settings.notificationInterval || 6;
        document.getElementById('enableNotifications').checked = settings.enabled !== false;
    }

    saveTelegramSettings() {
        const settings = {
            botToken: document.getElementById('botToken').value.trim(),
            chatId: document.getElementById('chatId').value.trim(),
            notificationInterval: parseInt(document.getElementById('notificationInterval').value, 10),
            enabled: document.getElementById('enableNotifications').checked
        };
        if (!settings.botToken) {
            alert('Пожалуйста, введите токен бота');
            return;
        }
        if (!settings.chatId) {
            alert('Пожалуйста, получите Chat ID');
            return;
        }
        localStorage.setItem('habitTrackerTelegram', JSON.stringify(settings));
        this.hideTelegramModal();
        alert('Настройки Telegram сохранены! Уведомления будут отправляться по выбранному интервалу.');
    }

    getTelegramSettings() {
        const saved = localStorage.getItem('habitTrackerTelegram');
        return saved ? JSON.parse(saved) : {};
    }

    async getChatId() {
        const botToken = document.getElementById('botToken').value.trim();
        if (!botToken) {
            alert('Сначала введите токен бота');
            return;
        }

        try {
            const response = await fetch(`https://api.telegram.org/bot${botToken}/getUpdates`);
            const data = await response.json();
            
            if (data.ok && data.result.length > 0) {
                const chatId = data.result[data.result.length - 1].message.chat.id;
                document.getElementById('chatId').value = chatId;
                alert(`Chat ID получен: ${chatId}`);
            } else {
                alert('Не найдено сообщений. Убедитесь, что вы написали боту сообщение.');
            }
        } catch (error) {
            alert('Ошибка при получении Chat ID. Проверьте токен бота.');
        }
    }

    async sendTelegramNotification(message) {
        const settings = this.getTelegramSettings();
        if (!settings.enabled || !settings.botToken || !settings.chatId) {
            return;
        }

        try {
            const response = await fetch(`https://api.telegram.org/bot${settings.botToken}/sendMessage`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    chat_id: settings.chatId,
                    text: message,
                    parse_mode: 'HTML'
                })
            });

            const data = await response.json();
            if (!data.ok) {
                console.error('Ошибка отправки Telegram уведомления:', data);
            }
        } catch (error) {
            console.error('Ошибка отправки Telegram уведомления:', error);
        }
    }

    checkAndSendNotifications() {
        const settings = this.getTelegramSettings();
        if (!settings.enabled) return;
        const now = Date.now();
        const lastSent = parseInt(localStorage.getItem('habitTrackerLastNotification') || '0', 10);
        const intervalMs = (settings.notificationInterval || 6) * 60 * 60 * 1000;
        if (now - lastSent >= intervalMs) {
            this.sendDailyNotifications();
            localStorage.setItem('habitTrackerLastNotification', now.toString());
        }
    }

    sendDailyNotifications() {
        if (this.habits.length === 0) {
            this.sendTelegramNotification('📅 <b>Трекер Привычек</b>\n\nУ вас пока нет привычек. Создайте первую привычку!\n\n<a href="https://nikitfkorneev.github.io/NikitaKorneev.github.io/">@nikitfkorneev.github.io</a>');
            return;
        }

        let message = '📅 <b>Ежедневное напоминание</b>\n\n';
        message += 'Не забудьте отметить свои привычки сегодня:\n\n';

        this.habits.forEach(habit => {
            const totalDays = habit.completedDays.length;
            const currentStreak = this.calculateCurrentStreak(habit.completedDays);
            
            message += `🔸 <b>${habit.name}</b>\n`;
            message += `   Всего дней: ${totalDays}\n`;
            message += `   Текущая серия: ${currentStreak}\n\n`;
        });

        message += '💡 Откройте трекер и отметьте сегодняшний день!\n\n';
        message += '<a href="https://nikitfkorneev.github.io/NikitaKorneev.github.io/">@nikitfkorneev.github.io</a>';

        this.sendTelegramNotification(message);
    }

    startNotificationTimer() {
        // Проверяем каждую минуту
        setInterval(() => {
            this.checkAndSendNotifications();
        }, 60000); // 60 секунд
    }
}

// Инициализация приложения
let habitTracker;
document.addEventListener('DOMContentLoaded', () => {
    habitTracker = new HabitTracker();
}); 