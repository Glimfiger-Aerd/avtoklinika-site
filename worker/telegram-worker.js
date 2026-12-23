export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "*";
    const cors = {
      "Access-Control-Allow-Origin": allowed === "*" ? "*" : (origin === allowed ? origin : "null"),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    if (url.pathname !== "/api/request" || request.method !== "POST") {
      return new Response("Not found", { status: 404, headers: cors });
    }
    const data = await request.json().catch(() => null);
    if (!data || !data.name || !data.phone || !data.brand || !data.model || !data.year || !data.problem) {
      return Response.json({ error: "Заполните обязательные поля" }, { status: 400, headers: cors });
    }
    const message = [
      "🚗 НОВАЯ ЗАЯВКА — АвтоКлиника+",
      `Проблема: ${data.problem}`,
      `Автомобиль: ${data.brand} ${data.model}, ${data.year}`,
      `Имя: ${data.name}`,
      `Телефон: ${data.phone}`,
      data.details ? `Комментарий: ${data.details}` : ""
    ].filter(Boolean).join("\\n");
    const tg = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message })
    });
    if (!tg.ok) return Response.json({ error: "Telegram delivery failed" }, { status: 502, headers: cors });
    return Response.json({ ok: true }, { headers: cors });
  }
};