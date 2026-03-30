/**
 * VTB GROUP — Cloudflare Worker
 * Receives contact form data and sends to Telegram Bot
 *
 * Environment variables (set in CF Dashboard):
 *   TELEGRAM_BOT_TOKEN  — Bot token from @BotFather
 *   TELEGRAM_CHAT_ID    — Chat/Group ID to send messages to
 *   ALLOWED_ORIGIN      — Your site domain (e.g. https://vtbgroup.kg)
 */

const RATE_LIMIT_SECONDS = 10;
const MAX_FIELD_LENGTH = 1000;
const MAX_BODY_SIZE = 10000; // 10KB

const VALID_TOPICS = [
    'Монолитные работы', 'Сварочные работы', 'Болтовой монтаж',
    'Кладочные работы', 'Электромонтаж', 'Сантехника', 'Другое'
];

// In-memory rate limit store (resets on worker restart; for production use CF KV or Durable Objects)
const rateLimitMap = new Map();

export default {
    async fetch(request, env) {
        // Require ALLOWED_ORIGIN to be configured
        const origin = env.ALLOWED_ORIGIN;
        if (!origin) {
            return new Response(JSON.stringify({ error: 'Server misconfigured' }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        // CORS preflight
        if (request.method === 'OPTIONS') {
            return new Response(null, {
                status: 204,
                headers: corsHeaders(origin),
            });
        }

        // Only POST allowed
        if (request.method !== 'POST') {
            return jsonResponse({ error: 'Method not allowed' }, 405, origin);
        }

        // Only /api/contact endpoint
        const url = new URL(request.url);
        if (url.pathname !== '/api/contact') {
            return jsonResponse({ error: 'Not found' }, 404, origin);
        }

        // Origin check (CSRF protection)
        const requestOrigin = request.headers.get('origin');
        if (requestOrigin !== origin) {
            return jsonResponse({ error: 'Forbidden' }, 403, origin);
        }

        // Content-Type check
        const contentType = request.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            return jsonResponse({ error: 'Invalid content type' }, 400, origin);
        }

        // Payload size check
        const contentLength = parseInt(request.headers.get('content-length') || '0', 10);
        if (contentLength > MAX_BODY_SIZE) {
            return jsonResponse({ error: 'Payload too large' }, 413, origin);
        }

        // Rate limiting by IP
        const clientIP = request.headers.get('cf-connecting-ip') || 'unknown';
        const now = Date.now();
        const lastRequest = rateLimitMap.get(clientIP);
        if (lastRequest && now - lastRequest < RATE_LIMIT_SECONDS * 1000) {
            return jsonResponse({ error: 'Too many requests' }, 429, origin);
        }
        rateLimitMap.set(clientIP, now);

        // Clean up old entries periodically
        if (rateLimitMap.size > 10000) {
            for (const [ip, time] of rateLimitMap) {
                if (now - time > 60000) rateLimitMap.delete(ip);
            }
        }

        try {
            const body = await request.json();

            const { topic, name, phone, message } = body;

            // Validate topic against whitelist
            if (!topic || typeof topic !== 'string' || !VALID_TOPICS.includes(topic)) {
                return jsonResponse({ error: 'Invalid topic' }, 400, origin);
            }
            if (!name || typeof name !== 'string' || name.length < 2 || name.length > 100) {
                return jsonResponse({ error: 'Invalid name' }, 400, origin);
            }
            if (!phone || typeof phone !== 'string' || !/^\+996\s?\(?\d{3}\)?\s?\d{3}[-\s]?\d{3}$/.test(phone)) {
                return jsonResponse({ error: 'Invalid phone' }, 400, origin);
            }

            const safeMessage = typeof message === 'string' ? message.substring(0, MAX_FIELD_LENGTH) : '';

            // Format Telegram message
            const text = [
                '📩 *Новая заявка с сайта ВТВ ГРУПП*',
                '',
                `🔹 *Тема:* ${escapeMarkdown(topic)}`,
                `👤 *Имя:* ${escapeMarkdown(name)}`,
                `📱 *Телефон:* ${escapeMarkdown(phone)}`,
                safeMessage ? `💬 *Сообщение:* ${escapeMarkdown(safeMessage)}` : '',
                '',
                `🕐 ${new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Bishkek' })}`,
            ].filter(Boolean).join('\n');

            // Send to Telegram
            const telegramURL = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`;
            const telegramResponse = await fetch(telegramURL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: env.TELEGRAM_CHAT_ID,
                    text: text,
                    parse_mode: 'Markdown',
                }),
            });

            if (!telegramResponse.ok) {
                return jsonResponse({ error: 'Failed to send message' }, 500, origin);
            }

            return jsonResponse({ success: true }, 200, origin);
        } catch (e) {
            return jsonResponse({ error: 'Bad request' }, 400, origin);
        }
    },
};

function corsHeaders(origin) {
    return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
    };
}

function jsonResponse(data, status, origin) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json',
            ...corsHeaders(origin),
        },
    });
}

function escapeMarkdown(text) {
    return text.replace(/([_*\[\]()~`>#+\-=|{}.!\\])/g, '\\$1');
}
