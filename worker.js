// ============================================================
//  Cloudflare Worker — безопасный прокси к Telegram
//  Токен хранится здесь (на сервере), а не на сайте, поэтому он скрыт.
// ============================================================
//
//  УСТАНОВКА (делается один раз):
//  1. https://dash.cloudflare.com -> Workers & Pages -> Create -> Worker
//  2. Вставьте содержимое этого файла в редактор и нажмите Deploy.
//  3. Settings -> Variables and Secrets -> добавьте два секрета:
//       BOT_TOKEN  = 123456789:ABCdef...   (токен от BotFather)
//       CHAT_ID    = 987654321             (ваш Telegram ID)
//  4. Скопируйте адрес воркера (https://....workers.dev) и впишите его
//     в переменную WORKER_URL в файле script.js.
// ============================================================

export default {
  async fetch(request, env) {
    // CORS-заголовки — разрешают браузеру отправлять запрос с сайта на воркер
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    // Браузер сначала шлёт предварительный OPTIONS-запрос — отвечаем на него
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    // Принимаем только POST-запросы (отправку формы)
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: cors });
    }

    try {
      // Читаем данные, присланные с сайта, и ограничиваем длину на всякий случай
      const data = await request.json();
      const guestName = String(data.guestName || "").slice(0, 200);
      const attendance = String(data.attendance || "").slice(0, 200);

      // Без имени гостя ничего не отправляем
      if (!guestName) {
        return new Response(JSON.stringify({ ok: false, error: "no name" }), {
          status: 400,
          headers: { ...cors, "Content-Type": "application/json" },
        });
      }

      // Формируем текст сообщения для Telegram
      const text =
        `🔔 *Тойға жаңа жауап келді!*\n\n` +
        `👤 *Қонақ:* ${guestName}\n` +
        `❓ *Жауап:* ${attendance}`;

      // Отправляем сообщение в Telegram. Токен и chat_id берём из секретов воркера (env)
      const tgResp = await fetch(
        `https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: env.CHAT_ID,
            text,
            parse_mode: "Markdown",
          }),
        }
      );

      // Возвращаем сайту результат: получилось или нет
      const ok = tgResp.ok;
      return new Response(JSON.stringify({ ok }), {
        status: ok ? 200 : 502,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    } catch (err) {
      // Любая непредвиденная ошибка
      return new Response(JSON.stringify({ ok: false, error: String(err) }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }
  },
};
