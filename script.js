// --- 1. ТАЙМЕР ОБРАТНОГО ОТСЧЁТА ---
// Дата свадьбы: 29 августа 2026 года, 18:00
const weddingDate = new Date("August 29, 2026 18:00:00").getTime();

// Запускаем интервал, который раз в секунду обновляет таймер
const timerFunction = setInterval(function() {
    const now = new Date().getTime();
    const distance = weddingDate - now; // сколько миллисекунд осталось до свадьбы

    // Переводим миллисекунды в дни, часы, минуты и секунды
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    // Выводим значения на страницу (добавляем ведущий ноль, если число меньше 10)
    if (document.getElementById("days")) {
        document.getElementById("days").innerText = days < 10 ? "0" + days : days;
        document.getElementById("hours").innerText = hours < 10 ? "0" + hours : hours;
        document.getElementById("minutes").innerText = minutes < 10 ? "0" + minutes : minutes;
        document.getElementById("seconds").innerText = seconds < 10 ? "0" + seconds : seconds;
    }

    // Если время свадьбы уже прошло — останавливаем таймер и показываем сообщение
    if (distance < 0) {
        clearInterval(timerFunction);
        document.getElementById("countdown-timer").innerHTML = "<p style=\"grid-column: span 4; font-family: 'Playfair Display', serif; font-size: 1.2rem; color: #8d7544;\">Той басталды немесе өтіп кетті!</p>";
    }
}, 1000); // 1000 мс = 1 секунда


// --- 2. УПРАВЛЕНИЕ ФОНОВОЙ МУЗЫКОЙ ---
const musicBtn = document.getElementById("music-btn");   // кнопка включения музыки
const musicIcon = document.getElementById("music-icon"); // иконка на кнопке (нота / пауза)
const bgMusic = document.getElementById("bg-music");     // сам аудио-элемент

// Включаем музыку и обновляем вид кнопки (иконка "пауза")
function playMusic() {
    // play() возвращает Promise (браузер может заблокировать автозапуск без действия пользователя)
    bgMusic.play().then(() => {
        musicBtn.classList.add("playing");
        musicIcon.classList.remove("fa-music");
        musicIcon.classList.add("fa-pause");
    }).catch(error => {
        console.log("Не удалось воспроизвести музыку:", error);
    });
}

// Ставим музыку на паузу и возвращаем иконку ноты
function pauseMusic() {
    bgMusic.pause();
    musicBtn.classList.remove("playing");
    musicIcon.classList.remove("fa-pause");
    musicIcon.classList.add("fa-music");
}

// По клику на кнопку переключаем воспроизведение: играет -> пауза, и наоборот
musicBtn.addEventListener("click", function() {
    if (bgMusic.paused) {
        playMusic();
    } else {
        pauseMusic();
    }
});

// Автозапуск при первом действии пользователя на странице (клик или касание).
// Браузеры блокируют звук до первого взаимодействия, поэтому ждём его.
function startMusicOnFirstInteraction() {
    if (bgMusic.paused) {
        playMusic();
    }
    // Слушатели одноразовые — после первого срабатывания удаляем, чтобы не мешать кнопке
    document.removeEventListener("click", startMusicOnFirstInteraction);
    document.removeEventListener("touchstart", startMusicOnFirstInteraction);
}

document.addEventListener("click", startMusicOnFirstInteraction);
document.addEventListener("touchstart", startMusicOnFirstInteraction);


// --- 3. ФОРМА RSVP И ОТПРАВКА В TELEGRAM ---
// БЕЗОПАСНОСТЬ: токен бота хранится НЕ здесь, а на Cloudflare Worker (см. worker.js).
// После установки воркера впишите его адрес в переменную ниже:
const WORKER_URL = ''; // Например: 'https://wedding.example.workers.dev'

const rsvpForm = document.getElementById("rsvp-form");        // сама форма
const modal = document.getElementById("success-modal");      // окно "Спасибо!"
const closeModal = document.querySelector(".close-modal");   // крестик закрытия окна
const submitBtn = document.getElementById("submit-btn");     // кнопка отправки

rsvpForm.addEventListener("submit", function(e) {
    e.preventDefault(); // отменяем стандартную перезагрузку страницы при отправке формы

    // Считываем введённые гостем данные
    const guestName = document.getElementById("guest-name").value.trim();
    const attendanceOption = document.querySelector('input[name="attendance"]:checked').value;

    if (!guestName) return; // без имени не отправляем

    // Временно блокируем кнопку, чтобы не было повторных отправок
    submitBtn.disabled = true;
    submitBtn.innerText = "Жіберілуде...";

    // Если адрес воркера не указан — работаем в тестовом режиме: просто показываем окно "Спасибо"
    if (!WORKER_URL) {
        console.log("WORKER_URL не указан. Данные формы:", { guestName, attendanceOption });
        modal.style.display = "flex";
        rsvpForm.reset();
        submitBtn.disabled = false;
        submitBtn.innerText = "Жауапты жіберу";
        return;
    }

    // Отправляем данные на воркер (он, в свою очередь, перешлёт их в Telegram)
    fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            guestName: guestName,
            attendance: attendanceOption
        })
    })
    .then(response => {
        if (response.ok) {
            // Успех — показываем окно благодарности и очищаем форму
            modal.style.display = "flex";
            rsvpForm.reset();
        } else {
            alert("Қателік орын алды. Қайтадан байқап көріңіз.");
        }
    })
    .catch(error => {
        // Ошибка сети (нет интернета и т.п.)
        console.error("Ошибка:", error);
        alert("Желілік қателік. Жауап жіберілмеді.");
    })
    .finally(() => {
        // В любом случае разблокируем кнопку обратно
        submitBtn.disabled = false;
        submitBtn.innerText = "Жауапты жіберу";
    });
});

// Закрытие окна "Спасибо" по клику на крестик
closeModal.addEventListener("click", function() {
    modal.style.display = "none";
});

// Закрытие окна по клику на тёмную область вокруг него
window.addEventListener("click", function(e) {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});
