// --- 1. КЕРІ САНАҚ ТАЙМЕРІ (ОБРАТНЫЙ ОТСЧЕТ) ---
// Той күні: 2026 жыл, Тамыздың 29-ы, сағат 18:00
const weddingDate = new Date("August 29, 2026 18:00:00").getTime();

const timerFunction = setInterval(function() {
    const now = new Date().getTime();
    const distance = weddingDate - now;

    // Күн, сағат, минут, секундтарды есептеу
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    // Экранға шығару
    if (document.getElementById("days")) {
        document.getElementById("days").innerText = days < 10 ? "0" + days : days;
        document.getElementById("hours").innerText = hours < 10 ? "0" + hours : hours;
        document.getElementById("minutes").innerText = minutes < 10 ? "0" + minutes : minutes;
        document.getElementById("seconds").innerText = seconds < 10 ? "0" + seconds : seconds;
    }

    // Егер уақыт өтіп кетсе
    if (distance < 0) {
        clearInterval(timerFunction);
        document.getElementById("countdown-timer").innerHTML = "<p style='grid-column: span 4; font-family: "Playfair Display", serif; font-size: 1.2rem; color: #8d7544;'>Той басталды немесе өтіп кетті!</p>";
    }
}, 1000);


// --- 2. МУЗЫКА ПЛЕЕРІ (УПРАВЛЕНИЕ МУЗЫКОЙ) ---
const musicBtn = document.getElementById("music-btn");
const musicIcon = document.getElementById("music-icon");
const bgMusic = document.getElementById("bg-music");

musicBtn.addEventListener("click", function() {
    if (bgMusic.paused) {
        bgMusic.play().then(() => {
            musicBtn.classList.add("playing");
            musicIcon.classList.remove("fa-music");
            musicIcon.classList.add("fa-pause");
        }).catch(error => {
            console.log("Музыка ойнату мүмкін болмады:", error);
        });
    } else {
        bgMusic.pause();
        musicBtn.classList.remove("playing");
        musicIcon.classList.remove("fa-pause");
        musicIcon.classList.add("fa-music");
    }
});


// --- 3. RSVP ЖӘНЕ TELEGRAM-ҒА ЖІБЕРУ (ОПРОС И ТЕЛЕГРАМ) ---
// ТӨМЕНДЕГІ ДЕРЕКТЕРДІ ӨЗ БОТЫҢЫЗДЫҢ МӘЛІМЕТТЕРІМЕН АУЫСТЫРЫҢЫЗ!
const TELEGRAM_BOT_TOKEN = 'ЖАЗБАҢЫЗ_ТОКЕНДІ_ОСЫНДА'; // Мысалы: '123456789:ABCdefGhIJKlmNoPQ...'
const TELEGRAM_CHAT_ID = 'ЖАЗБАҢЫЗ_ЧАТ_ID_ОСЫНДА';     // Мысалы: '-100123456789' немесе '987654321'

const rsvpForm = document.getElementById("rsvp-form");
const modal = document.getElementById("success-modal");
const closeModal = document.querySelector(".close-modal");
const submitBtn = document.getElementById("submit-btn");

rsvpForm.addEventListener("submit", function(e) {
    e.preventDefault(); // Форманың қайта жүктелуін блоктаймыз

    const guestName = document.getElementById("guest-name").value.trim();
    const attendanceOption = document.querySelector('input[name="attendance"]:checked').value;

    if (!guestName) return;

    // Батырманы уақытша блоктаймыз
    submitBtn.disabled = true;
    submitBtn.innerText = "Жіберілуде...";

    // Телеграмға жіберілетін мәтінді дайындау
    const message = `🔔 *Тойға жаңа жауап келді!*

👤 *Қонақ:* ${guestName}
❓ *Жауап:* ${attendanceOption}`;

    // Егер токен мен чат ID жазылмаған болса, тек тестілік модальді терезе көрсетіледі
    if (TELEGRAM_BOT_TOKEN === 'ЖАЗБАҢЫЗ_ТОКЕНДІ_ОСЫНДА' || TELEGRAM_CHAT_ID === 'ЖАЗБАҢЫЗ_ЧАТ_ID_ОСЫНДА') {
        console.log("Telegram баптаулары енгізілмеген. Форма нәтижесі:", { guestName, attendanceOption });
        
        // Модальді терезені ашу
        modal.style.display = "flex";
        rsvpForm.reset();
        submitBtn.disabled = false;
        submitBtn.innerText = "Жауапты жіберу";
        return;
    }

    // Telegram Bot API-ге запрос жіберу
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: 'Markdown'
        })
    })
    .then(response => {
        if (response.ok) {
            // Модальді терезені ашу
            modal.style.display = "flex";
            rsvpForm.reset();
        } else {
            alert("Қателік орын алды. Қайтадан байқап көріңіз.");
        }
    })
    .catch(error => {
        console.error("Қателік:", error);
        alert("Желілік қателік. Жауап жіберілмеді.");
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.innerText = "Жауапты жіберу";
    });
});

// Модальді терезені жабу
closeModal.addEventListener("click", function() {
    modal.style.display = "none";
});

window.addEventListener("click", function(e) {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});
