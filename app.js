document.addEventListener('DOMContentLoaded', () => {
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const clearChatBtn = document.getElementById('clear-chat');
    const langSelect = document.getElementById('lang-select');
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');

    let currentLang = 'uz';

    const translations = {
        uz: {
            title: "Global AI Asistan",
            subtitle: "Bepul va xavfsiz sun'iy intellekt",
            placeholder: "Xabaringizni yozing...",
            send: "Yuborish",
            clear: "Suhbatni tozalash",
            online: "Global rejim faol (Bepul)",
            error: "Xatolik yuz berdi. Iltimos qayta urinib ko'ring."
        },
        en: {
            title: "Global AI Assistant",
            subtitle: "Free and secure artificial intelligence",
            placeholder: "Type your message...",
            send: "Send",
            clear: "Clear Chat",
            online: "Global mode active (Free)",
            error: "An error occurred. Please try again."
        },
        ru: {
            title: "Глобальный ИИ-ассистент",
            subtitle: "Бесплатный и безопасный искусственный интеллект",
            placeholder: "Введите ваше сообщение...",
            send: "Отправить",
            clear: "Очистить чат",
            online: "Глобальный режим активен (Бесплатно)",
            error: "Произошла ошибка. Пожалуйста, попробуйте снова."
        }
    };

    function updateLanguage(lang) {
        currentLang = lang;
        try {
            document.querySelector('header h1').textContent = translations[lang].title;
            document.querySelector('header p').textContent = translations[lang].subtitle;
            userInput.placeholder = translations[lang].placeholder;
            sendBtn.textContent = translations[lang].send;
            clearChatBtn.textContent = translations[lang].clear;
            statusText.textContent = translations[lang].online;
        } catch (e) {
            console.error("Localization error:", e);
        }
    }

    langSelect.addEventListener('change', (e) => {
        updateLanguage(e.target.value);
    });

    // Theme Switcher
    themeToggle.addEventListener('click', () => {
        try {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        } catch (e) {
            console.error("Theme toggle error:", e);
        }
    });

    // Load saved theme
    try {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    } catch (e) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }

    // Clear Chat
    clearChatBtn.addEventListener('click', () => {
        try {
            chatBox.innerHTML = '';
            appendMessage('AI', translations[currentLang].subtitle, 'ai-message');
        } catch (e) {
            console.error("Clear chat error:", e);
        }
    });

    // Append Message Function
    function appendMessage(sender, text, className) {
        try {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${className}`;
            
            const contentDiv = document.createElement('div');
            contentDiv.className = 'message-content';
            contentDiv.textContent = text;
            
            messageDiv.appendChild(contentDiv);
            chatBox.appendChild(messageDiv);
            chatBox.scrollTop = chatBox.scrollHeight;
        } catch (e) {
            console.error("Append message error:", e);
        }
    }

    // Send Message Logic
    async function handleSendMessage() {
        const text = userInput.value.trim();
        if (!text) return;

        appendMessage('User', text, 'user-message');
        userInput.value = '';
        userInput.style.height = 'auto';

        // Loading indicator
        const loadingId = 'loading-' + Date.now();
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'message ai-message';
        loadingDiv.id = loadingId;
        loadingDiv.innerHTML = '<div class="message-content">...</div>';
        chatBox.appendChild(loadingDiv);
        chatBox.scrollTop = chatBox.scrollHeight;

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message: text, lang: currentLang })
            });

            const data = await response.json();
            
            const element = document.getElementById(loadingId);
            if (element) element.remove();

            if (data.success && data.reply) {
                appendMessage('AI', data.reply, 'ai-message');
            } else {
                appendMessage('AI', translations[currentLang].error, 'ai-message');
            }
        } catch (error) {
            console.error("API Error:", error);
            const element = document.getElementById(loadingId);
            if (element) element.remove();
            appendMessage('AI', translations[currentLang].error, 'ai-message');
        }
    }

    sendBtn.addEventListener('click', handleSendMessage);
    
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    });

    // Auto-resize textarea
    userInput.addEventListener('input', function() {
        try {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        } catch (e) {
            console.error("Textarea resize error:", e);
        }
    });

    // Initial check
    statusDot.style.backgroundColor = '#10a37f';
    statusText.textContent = translations[currentLang].online;
});