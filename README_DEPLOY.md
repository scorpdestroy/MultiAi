# MultiAI deploy pack

Скопируй файлы `Dockerfile`, `.dockerignore`, `docker-compose.yml` в корень проекта `MultiAI` на VPS.

Рекомендуемый способ публикации рядом с уже существующим сайтом — отдельный поддомен, например `ai.example.com`, потому что frontend использует абсолютные пути `/api`, `/styles.css`, `/text.html`.

1. Создать DNS A-запись `ai` -> IP VPS.
2. На VPS положить проект в `/opt/multiai`.
3. В `.env` поставить `PORT=3000` и API-ключи.
4. Запустить:

```bash
cd /opt/multiai
docker compose up -d --build
curl -I http://127.0.0.1:3001
curl http://127.0.0.1:3001/api/config
```

5. Поставить nginx-конфиг из `nginx-subdomain.conf`, заменить `ai.example.com` на свой домен.
6. Выпустить SSL:

```bash
sudo certbot --nginx -d ai.example.com
```
