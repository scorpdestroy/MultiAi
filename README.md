# Multi-AI Compare Prototype

Локальный MVP для сравнения нескольких AI API на одном экране: один текстовый prompt, один image prompt, параллельная генерация и карточки результатов.

## Стек

- Backend: Node.js + Express, ES modules
- Frontend: обычный HTML/CSS/JS без сборщика
- Entry point: `server.js`
- Провайдеры: `src/providers`
- Frontend JS: `public/app.js`

## Бесплатные / пробные адаптеры

Текст:

- Gemini API Free Tier: `GEMINI_API_KEY`
- OpenRouter Free Router: `OPENROUTER_API_KEY`, модель `openrouter/free`
- Pollinations Text: `POLLINATIONS_API_KEY`, OpenAI-compatible endpoint
- Hugging Face Text: `HF_TOKEN`, Inference Providers `chatCompletion`

Картинки:

- Pollinations Image: `POLLINATIONS_API_KEY`, `GET https://gen.pollinations.ai/image/{prompt}`
- Hugging Face Image: `HF_TOKEN`, Inference Providers `textToImage`

Ключи не отправляются на frontend. Для Pollinations Image backend сам скачивает изображение и возвращает безопасный `data:image/...` результат.

## Установка

```bash
npm install
cp .env.example .env
npm run dev
```

Открой:

```text
http://localhost:3000
```

## Где получить ключи

- Gemini: https://aistudio.google.com/apikey
- OpenRouter: https://openrouter.ai/settings/keys
- Pollinations: https://enter.pollinations.ai
- Hugging Face: https://huggingface.co/settings/tokens

## Что уже стабилизировано

- `/api/config` отдаёт только публичную информацию о провайдерах: id, label, availability, ссылки на ключи и документацию.
- `/api/generate` валидирует prompt, массивы провайдеров и unavailable providers.
- Есть лимиты длины prompt через `.env`.
- Ошибки внешних API нормализуются и редактируют похожие на ключи значения.
- Image URL проверяется на backend и frontend.
- Адаптеры разнесены по отдельным файлам, но запуск остался прежним.

## Чего здесь пока нет

- базы данных;
- авторизации;
- очереди задач;
- биллинга;
- сложного деплоя;
- React/Vite/Next.
