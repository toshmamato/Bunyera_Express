export async function sendTelegramNotification(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID || '1454080589';
  if (!token) {
    console.warn('Telegram bot token topilmadi (.env ichida TELEGRAM_BOT_TOKEN ni tekshiring)');
    return;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML'
      })
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error('Telegram yuborish xatosi:', errText);
    }
  } catch (err) {
    console.error('Telegram fetch xatosi:', err.message);
  }
}

export async function sendOrderToTelegram(order) {
  const orderCode = order?.orderNumber || order?._id || 'Yangi buyurtma';
  const customerName = order?.customer?.name || order?.user?.name || 'Mijoz';
  const customerPhone = order?.customer?.phone || order?.user?.phone || '';
  const address = order?.customer?.address || order?.deliveryAddress || 'Ko‘rsatilmagan';
  const total = order?.pricing?.total ?? order?.totalAmount ?? 0;

  const text =
    `🍔 <b>Bunyera_Express buyurtma: ${orderCode}</b>\n` +
    `👤 Mijoz: ${customerName} ${customerPhone ? `(${customerPhone})` : ''}\n` +
    `📍 Manzil: ${address}\n` +
    `💰 Summa: <b>${Number(total).toLocaleString()} so‘m</b>`;

  await sendTelegramNotification(text);
}
