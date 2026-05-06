initHome();

async function initHome() {
  const textMeta = document.getElementById('textProvidersMeta');
  const imageMeta = document.getElementById('imageProvidersMeta');
  const providerStatus = document.getElementById('providerStatus');

  try {
    const config = await requestJson('/api/config');
    const textReady = config.text.filter((item) => item.available).length;
    const imageReady = config.image.filter((item) => item.available).length;

    textMeta.textContent = `${textReady} из ${config.text.length} подключены`;
    imageMeta.textContent = `${imageReady} из ${config.image.length} подключены`;

    [...config.text, ...config.image].forEach((item) => {
      const chip = document.createElement('div');
      chip.className = 'status-chip';

      const name = document.createElement('strong');
      name.textContent = item.label;

      const status = document.createElement('span');
      status.className = item.available ? 'ok' : 'bad';
      status.textContent = item.available ? 'available' : 'no key';

      chip.append(name, status);
      providerStatus.appendChild(chip);
    });
  } catch (error) {
    textMeta.textContent = 'Ошибка конфига';
    imageMeta.textContent = 'Ошибка конфига';
    providerStatus.textContent = error.message || 'Не удалось загрузить провайдеры.';
  }
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Не удалось выполнить запрос.');
  }

  return data;
}
