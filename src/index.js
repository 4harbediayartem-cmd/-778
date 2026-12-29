
const BOT_TOKEN = "9059174658:AAG9OGbJdZZKgEY1V3L9daGFursZZsRHNMI";

const CHANNEL = "@marusayvpn";
const CHANNEL_URL = "https://t.me/marusayvpn";

const HAPP_LINK = "happ://crypt/OGXpbVPuTgbqyxBDzFDz4BPVQNq8KYcm+h/BHVVcSrqIHpw0NgfhFZvnA2vfXidVh8gUfSfqmPNCZVi0BZFfum3soa2agmpbWnQx4gop7fW82nVXbjyasel0lWi3MBr0tvNbiGG9MlNW+5WElbcHDsMix/+AzjRZO+XcQbj3uyQ=";

const ICNY_LINK = "incy://crypt1/fatD6ZEOofvtUDWv4yN_CqQ23VM6kkjDqNi688UKtFoC16r97U2__T62iJ2i-_Tl89MxBzALG1O8cy9vn1rbbxkj-qNmCuKxJg0RTXY";

const AMNEZIA_LINK = "vpn://AAABd3jaJY9Nj4IwEIbv8yu4a2BaoEATDxtXrRhcdtX9iNkD0uKSIBjAz19v62YO75NpJzPPdl73qi2yXP1C2pbnrFcLdbNG1ny2DIu2EF_7d1o7jOZyPTiqIr3Es3FTp0k0-Ll_FMl9IroRvEjZqq7TYySgNmE22nRoUYaMewEiJwR5yHLknt7EWUYD7rp-wGXkMnhdrsyg_ayhBtRFIFlvTJuGCHGuiboQH8paE2OhxuxqnhE9EMQQCGp-gXB1uCA8HR7ANlWq1W6nXVXm_2q7w_fbeDAl0-skmUbyVi6o8B2y2vR3gfHps_HJH72kxf7WaLWqai5KzlNjh8_b0MGhxbmDMKnlsSnr3uxnWtyPbBLpxJB7PiKkqu3Krld1v1DqmFXlWZkbfXgAqbJkdg#WARP 162.159";

async function tg(method, data) {
  const response = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }
  );

  return response.json();
}

async function send(chatId, text, keyboard) {
  const data = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true
  };

  if (keyboard) data.reply_markup = keyboard;

  return tg("sendMessage", data);
}

async function subscribed(userId) {
  try {
    const result = await tg("getChatMember", {
      chat_id: CHANNEL,
      user_id: userId
    });

    if (!result.ok) return false;

    const member = result.result;

    return ["creator", "administrator", "member"].includes(member.status) ||
      (member.status === "restricted" && member.is_member);
  } catch {
    return false;
  }
}

function menu() {
  return {
    inline_keyboard: [
      [{ text: "🔌 Подключиться", callback_data: "connect" }],
      [{ text: "💎 Тарифы", callback_data: "tariffs" }],
      [{ text: "📢 Реклама других VPN", callback_data: "ads" }],
      [{ text: "🛡 Амнезия сервера", callback_data: "amnezia" }]
    ]
  };
}

async function subscriptionMessage(chatId) {
  return send(
    chatId,
    "👋 Привет! Чтобы активировать бота, подпишись на канал:\n\n" +
    CHANNEL_URL +
    "\n\nПосле подписки нажми кнопку проверки.",
    {
      inline_keyboard: [
        [{ text: "📢 Подписаться", url: CHANNEL_URL }],
        [{ text: "✅ Проверить подписку", callback_data: "check_sub" }]
      ]
    }
  );
}

async function showMenu(chatId) {
  return send(
    chatId,
    "🔥 Добро пожаловать в Marusay VPN!\n\nВыбери раздел:",
    menu()
  );
}

async function callbackAnswer(id, text, alert = false) {
  return tg("answerCallbackQuery", {
    callback_query_id: id,
    text,
    show_alert: alert
  });
}

async function handleUpdate(update) {
  if (update.message?.text) {
    const msg = update.message;
    const command = msg.text.trim().split(/\s+/)[0].split("@")[0];

    if (command === "/start" || command === "/menu") {
      if (await subscribed(msg.from.id)) {
        return showMenu(msg.chat.id);
      }

      return subscriptionMessage(msg.chat.id);
    }
  }

  if (update.callback_query) {
    const q = update.callback_query;
    const chatId = q.message.chat.id;
    const userId = q.from.id;
    const data = q.data;

    if (data === "check_sub") {
      if (await subscribed(userId)) {
        await callbackAnswer(q.id, "Подписка подтверждена!");
        return showMenu(chatId);
      }

      return callbackAnswer(
        q.id,
        "Сначала подпишись на канал!",
        true
      );
    }

    if (!(await subscribed(userId))) {
      await callbackAnswer(q.id, "Сначала подпишись!", true);
      return subscriptionMessage(chatId);
    }

    await callbackAnswer(q.id, "Готово");

    switch (data) {
      case "connect":
        return send(chatId, "🔌 Выбери тариф:", {
          inline_keyboard: [
            [{ text: "🆓 Бесплатный — доступен", callback_data: "free" }],
            [{ text: "💎 Платный — разрабатывается", callback_data: "paid" }],
            [{ text: "⬅️ Назад", callback_data: "back" }]
          ]
        });

      case "tariffs":
        return send(
          chatId,
          "💎 ТАРИФЫ MARUSAY VPN\n\n" +
          "🆓 Бесплатный — доступен\n\n" +
          "💎 Платный — разрабатывается",
          {
            inline_keyboard: [
              [{ text: "🆓 Бесплатный", callback_data: "free" }],
              [{ text: "💎 Платный", callback_data: "paid" }],
              [{ text: "⬅️ Назад", callback_data: "back" }]
            ]
          }
        );

      case "free":
        return send(chatId, "🆓 Бесплатный тариф выбран!\n\n📲 Выбери приложение:", {
          inline_keyboard: [
            [
              { text: "HAPP", callback_data: "happ" },
              { text: "ICNY", callback_data: "icny" }
            ],
            [{ text: "⬅️ Назад", callback_data: "connect" }]
          ]
        });

      case "paid":
        return send(
          chatId,
          "💎 Платный тариф пока разрабатывается.\n\nСледи за новостями!"
        );

      case "happ":
        return send(
          chatId,
          "✅ Клиент HAPP\n\n🔗 Ссылка подключения:\n\n" + HAPP_LINK
        );

      case "icny":
        return send(
          chatId,
          "✅ Клиент ICNY\n\n🔗 Ссылка подключения:\n\n" + ICNY_LINK
        );

      case "ads":
        return send(
          chatId,
          "📢 ДРУГИЕ VPN:\n\n" +
          "1. Song VPN\nhttps://t.me/song69vpn\n\n" +
          "2. Sipi VPN\nhttps://t.me/sipivpnbot\n\n" +
          "3. Radiant VPN\nhttps://t.me/RadiantVPNbot"
        );

      case "amnezia":
        return send(
          chatId,
          "🛡 АМНЕЗИЯ СЕРВЕРА\n\n" +
          "🌐 Сервер: WARP 162.159\n\n" +
          "🔗 Ссылка подключения:\n\n" + AMNEZIA_LINK
        );

      case "back":
        return showMenu(chatId);
    }
  }
}

export default {
  async fetch(request) {
    if (request.method === "GET") {
      return new Response("Marusay VPN Bot работает!");
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    if (!BOT_TOKEN || BOT_TOKEN === "9059174658:AAG9OGbJdZZKgEY1V3L9daGFursZZsRHNMI") {
      return new Response("Вставь токен в index.js", { status: 500 });
    }

    try {
      const update = await request.json();
      await handleUpdate(update);
      return new Response("OK");
    } catch (error) {
      console.error(error);
      return new Response("Error", { status: 500 });
    }
  }
};