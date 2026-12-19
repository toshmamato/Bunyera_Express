export function startTelegramBot() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || token === "YOUR_BOT_TOKEN" || token.includes("HAQIQIY")) {
    console.log("Telegram bot token kiritilmagan, bot polling o'chiq.");
    return;
  }

  let offset = 0;

  async function poll() {
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${token}/getUpdates?offset=${offset}&timeout=20`
      );
      const data = await res.json();

      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          const msg = update.message;
          if (!msg?.text) continue;

          const chatId = msg.chat.id;
          const text = msg.text.trim();

          if (text.startsWith("/start")) {
            await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                chat_id: chatId,
                parse_mode: "HTML",
                text: [
                  `👑 <b>BUNYERA EXPRESS</b> botiga xush kelibsiz!`,
                  ``,
                  `Sizning Chat ID raqamingiz: <code>${chatId}</code>`,
                  `Saytdan yangi buyurtma berilganda barcha cheklar shu yerga keladi.`,
                ].join("\n"),
              }),
            });
          }
        }
      }
    } catch (err) {
      await new Promise((r) => setTimeout(r, 3000));
    }
    setImmediate(poll);
  }

  console.log("Telegram bot polling ishga tushdi!");
  poll();
}