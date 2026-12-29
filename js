========================================================================
FILE: src/index.js
========================================================================
const API = (token) => `https://api.telegram.org/bot${token}`;

const HAPP_LINK = "happ://crypt/OGXpbVPuTgbqyxBDzFDz4BPVQNq8KYcm+h/BHVVcSrqIHpw0NgfhFZvnA2vfXidVh8gUfSfqmPNCZVi0BZFfum3soa2agmpbWnQx4gop7fW82nVXbjyasel0lWi3MBr0tvNbiGG9MlNW+5WElbcHDsMix/+AzjRZO+XcQbj3uyQ=";
const ICNY_LINK = "incy://crypt1/fatD6ZEOofvtUDWv4yN_CqQ23VM6kkjDqNi688UKtFoC16r97U2__T62iJ2i-_Tl89MxBzALG1O8cy9vn1rbbxkj-qNmCuKxJg0RTXY";
const AMNEZIA_LINK = "vpn://AAABd3jaJY9Nj4IwEIbv8yu4a2BaoEATDxtXrRhcdtX9iNkD0uKSIBjAz19v62YO75NpJzPPdl73qi2yXP1C2pbnrFcLdbNG1ny2DIu2EF_7d1o7jOZyPTiqIr3Es3FTp0k0-Ll_FMl9IroRvEjZqq7TYySgNmE22nRoUYaMewEiJwR5yHLknt7EWUYD7rp-wGXkMnhdrsyg_ayhBtRFIFlvTJuGCHGuiboQH8paE2OhxuxqnhE9EMQQCGp-gXB1uCA8HR7ANlWq1W6nXVXm_2q7w_fbeDAl0-skmUbyVi6o8B2y2vR3gfHps_HJH72kxf7WaLWqai5KzlNjh8_b0MGhxbmDMKnlsSnr3uxnWtyPbBLpxJB7PiKkqu3Krld1v1DqmFXlWZkbfXgAqbJkdg#WARP 162.159";

async function telegram(env, method, payload) {
  const response = await fetch(`${API(env.9059174658:AAG9OGbJdZZKgEY1V3L9daGFursZZsRHNMI)}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!result.ok) {
    console.error(`Telegram ${method} error:`, result);
  }
  return result;
}

async function isSubscribed(env, userId) {
  const result = await telegram(env, "getChatMember", {
    chat_id: env.CHANNEL || "@marusayvpn",
    user_id: userId
  });
  if (!result.ok) return false;
  const member = result.result;
  return ["creator", "administrator", "member"].includes(member.status) ||
    (member.status === "restricted" && member.is_member === true);
}

async function sendMessage(env, chatId, text, replyMarkup) {
  const payload = { chat_id: chatId, text, disable_web_page_preview: true };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  return telegram(env, "sendMessage", payload);
}

function mainMenu() {
  return {
    inline_keyboard: [
      [{ text: "🔌 Подключиться", callback_data: "connect" }],
      [{ text: "💎 Тарифы", callback_data: "tariffs" }],
      [{ text: "📢 Реклама других VPN", callback_data: "ads" }],
      [{ text: "🛡 Амнезия сервера", callback_data: "amnezia" }]
    ]
  };
}

async function showSubscription(env, chatId) {
  const channelUrl = env.CHANNEL_URL || "https://t.me/marusayvpn";
  return sendMessage(
    env,
    chatId,
    `👋 Привет! Чтобы активировать бота, подпишись на наш канал:\n\n${channelUrl}\n\nПосле подписки нажми «Проверить подписку».`,
    {
      inline_keyboard: [
        [{ text: "📢 Подписаться", url: channelUrl }],
        [{ text: "✅ Проверить подписку", callback_data: "check_sub" }]
      ]
    }
  );
}

async function showMenu(env, chatId) {
  return sendMessage(
    env,
    chatId,
    "🔥 Добро пожаловать в Marusay VPN!\n\nВыбери нужный раздел:",
    mainMenu()
  );
}

async function answerCallback(env, callbackId, text, showAlert = false) {
  return telegram(env, "answerCallbackQuery", {
    callback_query_id: callbackId,
    text,
    show_alert: showAlert
  });
}

async function handleMessage(env, message) {
  if (!message?.text) return;
  const chatId = message.chat.id;
  const userId = message.from.id;
  const command = message.text.trim().split(/\s+/)[0].split("@")[0];

  if (command === "/start" || command === "/menu") {
    if (await isSubscribed(env, userId)) {
      return showMenu(env, chatId);
    }
    return showSubscription(env, chatId);
  }
}

async function handleCallback(env, query) {
  const chatId = query.message?.chat?.id;
  const userId = query.from.id;
  const data = query.data;

  if (!chatId) {
    return answerCallback(env, query.id, "Не удалось определить чат.", true);
  }

  if (data === "check_sub") {
    if (await isSubscribed(env, userId)) {
      await answerCallback(env, query.id, "✅ Подписка подтверждена!");
      return showMenu(env, chatId);
    }
    return answerCallback(env, query.id, "❌ Сначала подпишись на канал!", true);
  }

  if (!(await isSubscribed(env, userId))) {
    await answerCallback(env, query.id, "Сначала подпишись на канал!", true);
    return showSubscription(env, chatId);
  }

  await answerCallback(env, query.id, "Готово");

  switch (data) {
    case "connect":
      return sendMessage(env, chatId, "🔌 Выбери тариф:", {
        inline_keyboard: [
          [{ text: "🆓 Бесплатный — доступен", callback_data: "free" }],
          [{ text: "💎 Платный — разрабатывается", callback_data: "paid" }],
          [{ text: "⬅️ Назад", callback_data: "back" }]
        ]
      });

    case "tariffs":
      return sendMessage(
        env,
        chatId,
        "💎 ТАРИФЫ MARUSAY VPN\n\n🆓 Бесплатный — доступен\n\n💎 Платный — разрабатывается",
        {
          inline_keyboard: [
            [{ text: "🆓 Бесплатный", callback_data: "free" }],
            [{ text: "💎 Платный", callback_data: "paid" }],
            [{ text: "⬅️ Назад", callback_data: "back" }]
          ]
        }
      );

    case "free":
      return sendMessage(env, chatId, "🆓 Бесплатный тариф выбран!\n\n📲 Выбери приложение:", {
        inline_keyboard: [
          [
            { text: "HAPP", callback_data: "happ" },
            { text: "ICNY", callback_data: "icny" }
          ],
          [{ text: "⬅️ Назад", callback_data: "connect" }]
        ]
      });

    case "paid":
      return sendMessage(
        env,
        chatId,
        "💎 Платный тариф пока разрабатывается.\n\nСледи за новостями в нашем канале!"
      );

    case "happ":
      return sendMessage(env, chatId, `✅ Выбран клиент HAPP!\n\n🔗 Ссылка для подключения:\n\n${HAPP_LINK}`);

    case "icny":
      return sendMessage(env, chatId, `✅ Выбран клиент ICNY!\n\n🔗 Ссылка для подключения:\n\n${ICNY_LINK}`);

    case "ads":
      return sendMessage(
        env,
        chatId,
        "📢 ДРУГИЕ VPN:\n\n1. Song VPN\nhttps://t.me/song69vpn\n\n2. Sipi VPN\nhttps://t.me/sipivpnbot\n\n3. Radiant VPN\nhttps://t.me/RadiantVPNbot"
      );

    case "amnezia":
      return sendMessage(
        env,
        chatId,
        `🛡 АМНЕЗИЯ СЕРВЕРА\n\n🌐 Сервер: WARP 162.159\n\n🔗 Ссылка подключения:\n\n${AMNEZIA_LINK}`
      );

    case "back":
      return showMenu(env, chatId);

    default:
      return;
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "GET") {
      return new Response("Marusay VPN Bot is running.", { status: 200 });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    if (!env.BOT_TOKEN) {
      return new Response("BOT_TOKEN secret is missing.", { status: 500 });
    }

    try {
      const update = await request.json();
      if (update.message) {
        await handleMessage(env, update.message);
      } else if (update.callback_query) {
        await handleCallback(env, update.callback_query);
      }
      return new Response("OK");
    } catch (error) {
      console.error("Update handler error:", error);
      return new Response("Internal Server Error", { status: 500 });
    }
  }
};


========================================================================
FILE: wrangler.toml
========================================================================
name = "marusay-vpn-bot"
main = "src/index.js"
compatibility_date = "2026-12-29"
workers_dev = true

[vars]
CHANNEL = "@marusayvpn"
CHANNEL_URL = "https://t.me/marusayvpn"

[observability]
enabled = true


========================================================================
FILE: package.json
========================================================================
{
  "name": "marusay-vpn-bot",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "deploy": "wrangler deploy",
    "dev": "wrangler dev",
    "set-webhook": "node set-webhook.js"
  },
  "devDependencies": {
    "wrangler": "^4.0.0"
  }
}


========================================================================
FILE: set-webhook.js
========================================================================
const token = process.env.BOT_TOKEN;
const workerUrl = process.env.WORKER_URL;

if (!token || !workerUrl) {
  console.error("Укажи BOT_TOKEN и WORKER_URL.");
  process.exit(1);
}

const url = `https://api.telegram.org/bot${token}/setWebhook`;
const response = await fetch(url, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ url: workerUrl })
});

const result = await response.json();
console.log(result);
if (!result.ok) process.exit(1);


========================================================================
FILE: README.md
========================================================================
# Marusay VPN Bot — Cloudflare Workers

## Файлы
- `src/index.js` — код Telegram-бота (Webhook, Cloudflare Workers).
- `wrangler.toml` — настройки Cloudflare.
- `package.json` — команды и Wrangler.
- `set-webhook.js` — установка Telegram webhook.

## Запуск

1. Установи Node.js и выполни:
   ```bash
   npm install
   ```
2. Авторизуй Wrangler:
   ```bash
   npx wrangler login
   ```
3. Добавь токен бота:
   ```bash
   npx wrangler secret put BOT_TOKEN
   ```
4. Опубликуй Worker:
   ```bash
   npm run deploy
   ```
5. Скопируй адрес Worker вида `https://marusay-vpn-bot.<твой-субдомен>.workers.dev`
   и установи webhook:
   ```bash
   BOT_TOKEN="токен_бота" WORKER_URL="https://адрес-твоего-worker" node set-webhook.js
   ```

Бот должен быть администратором канала `@marusayvpn`, иначе Telegram не даст ему проверять подписку.

Важно: не публикуй токен бота и конфигурационные ссылки в открытом доступе.


