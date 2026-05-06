const mode = document.body.dataset.mode;

const nodes = {
  prompt: document.getElementById('prompt'),
  promptCounter: document.getElementById('promptCounter'),
  providers: document.getElementById('providers'),
  providerCount: document.getElementById('providerCount'),
  runBtn: document.getElementById('runBtn'),
  status: document.getElementById('status'),
  results: document.getElementById('results'),
  resultSummary: document.getElementById('resultSummary'),
};

const presets = {
  headline: 'Напиши 5 коротких рекламных заголовков для премиальной линейки матовых помад. Тон: уверенный, современный, без клише.',
  social: 'Напиши пост для соцсетей о новой лимитированной коллекции кофе. Стиль: тёплый, вкусный, живой, без канцелярита.',
  offer: 'Сформулируй 4 варианта оффера для лендинга AI-сервиса, который сравнивает креативы от разных нейросетей.',
  beauty: 'Premium beauty advertising photo, matte lipstick collection, clean studio lighting, luxury cosmetics campaign, soft pink, graphite black and warm gold accents',
  product: 'High-end product advertising image, elegant perfume bottle on reflective surface, dramatic rim light, luxury brand campaign, cinematic composition',
  studio: 'Futuristic creative studio dashboard, multiple AI generated ad concepts on glass displays, cinematic lighting, premium interface, editorial look',
};

initLab();
bindLabEvents();

async function initLab() {
  renderEmpty();
  updateCounter();

  try {
    const config = await requestJson('/api/config');
    const providers = mode === 'text' ? config.text : config.image;
    const ready = providers.filter((item) => item.available).length;

    renderProviders(providers);
    nodes.providerCount.textContent = `${ready} online`;
    nodes.status.textContent = ready > 0
      ? 'Готово. Выбери провайдеры и запускай генерацию.'
      : 'Нет доступных провайдеров. Добавь ключи в .env.';
  } catch (error) {
    nodes.status.textContent = error.message || 'Не удалось загрузить провайдеры.';
  }
}

function bindLabEvents() {
  nodes.prompt.addEventListener('input', updateCounter);
  nodes.runBtn.addEventListener('click', runGeneration);

  document.querySelectorAll('[data-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      nodes.prompt.value = presets[button.dataset.preset] || '';
      updateCounter();
    });
  });
}

async function runGeneration() {
  const prompt = nodes.prompt.value.trim();
  const selectedProviders = getChecked(nodes.providers);

  if (!prompt) {
    nodes.status.textContent = 'Заполни prompt перед запуском.';
    return;
  }

  if (selectedProviders.length === 0) {
    nodes.status.textContent = 'Выбери хотя бы одного провайдера.';
    return;
  }

  document.body.classList.add('is-running');
  nodes.runBtn.disabled = true;
  nodes.resultSummary.textContent = 'В работе...';
  nodes.status.textContent = 'Запросы ушли параллельно. Жду ответы моделей...';
  renderLoading(selectedProviders.length);

  const body = mode === 'text'
    ? { textPrompt: prompt, imagePrompt: '', textProviders: selectedProviders, imageProviders: [] }
    : { textPrompt: '', imagePrompt: prompt, textProviders: [], imageProviders: selectedProviders };

  try {
    const data = await requestJson('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const results = mode === 'text' ? data.textResults || [] : data.imageResults || [];
    renderResults(results);

    const okCount = results.filter((item) => item.ok).length;
    nodes.resultSummary.textContent = `OK: ${okCount} / ${results.length}`;
    nodes.status.textContent = 'Готово. Можно сравнивать результаты.';
  } catch (error) {
    nodes.status.textContent = error.message || 'Ошибка запроса';
    nodes.resultSummary.textContent = 'Ошибка';
  } finally {
    document.body.classList.remove('is-running');
    nodes.runBtn.disabled = false;
  }
}

function renderProviders(items) {
  clearNode(nodes.providers);

  items.forEach((item) => {
    const row = document.createElement('label');
    row.className = `provider-option ${item.available ? '' : 'disabled'}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = item.id;
    checkbox.checked = item.available;
    checkbox.disabled = !item.available;

    const name = document.createElement('span');
    name.className = 'provider-name';
    name.textContent = item.label;

    const state = document.createElement('span');
    state.className = `provider-state ${item.available ? 'ok' : 'bad'}`;
    state.textContent = item.available ? 'online' : 'no key';

    const links = document.createElement('span');
    links.className = 'provider-links';
    links.append(createLink(item.keyUrl, 'ключ'), createLink(item.docsUrl, 'доки'));

    row.append(checkbox, name, state, links);
    nodes.providers.appendChild(row);
  });
}

function renderResults(results) {
  clearNode(nodes.results);

  if (!results.length) {
    renderEmpty();
    return;
  }

  results.forEach((item) => {
    const card = createResultCard(item);

    if (mode === 'image' && item.ok && isSafeImageUrl(item.imageUrl)) {
      const box = document.createElement('div');
      box.className = 'image-box';

      const image = document.createElement('img');
      image.src = item.imageUrl;
      image.alt = `Generated image from ${item.label}`;

      box.appendChild(image);
      card.appendChild(box);
    } else {
      const output = document.createElement('div');
      output.className = 'output';
      output.textContent = item.ok ? item.output : item.error || 'Неизвестная ошибка';
      card.appendChild(output);
    }

    nodes.results.appendChild(card);
  });
}

function createResultCard(item) {
  const card = document.createElement('article');
  card.className = 'card';

  const title = document.createElement('h3');
  title.textContent = item.label;

  const meta = document.createElement('div');
  meta.className = 'meta';

  const status = document.createElement('span');
  status.className = item.ok ? 'ok' : 'bad';
  status.textContent = item.ok ? 'успех' : 'ошибка';

  meta.append(status, `${item.model || '-'} · ${item.latencyMs} ms`);
  card.append(title, meta);
  return card;
}

function renderEmpty() {
  clearNode(nodes.results);
  const card = document.createElement('div');
  card.className = 'empty-state';

  const content = document.createElement('div');
  const title = document.createElement('strong');
  const text = document.createElement('span');

  title.textContent = mode === 'text' ? 'Здесь появятся варианты текста' : 'Здесь появится галерея изображений';
  text.textContent = mode === 'text'
    ? 'Запусти несколько моделей и сравни их рекламные варианты.'
    : 'Запусти генераторы и сравни визуальные направления.';

  content.append(title, text);
  card.appendChild(content);
  nodes.results.appendChild(card);
}

function renderLoading(count) {
  clearNode(nodes.results);

  for (let index = 0; index < count; index += 1) {
    const card = document.createElement('article');
    card.className = 'card skeleton';

    const title = document.createElement('h3');
    title.textContent = 'Ожидание ответа';

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = 'provider running';

    card.append(title, meta);
    nodes.results.appendChild(card);
  }
}

function updateCounter() {
  nodes.promptCounter.textContent = `${nodes.prompt.value.length} / ${nodes.prompt.maxLength}`;
}

function createLink(href, text) {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.textContent = text;
  return link;
}

function getChecked(root) {
  return [...root.querySelectorAll('input[type="checkbox"]:checked')].map((input) => input.value);
}

function clearNode(node) {
  node.replaceChildren();
}

function isSafeImageUrl(value) {
  return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(String(value || ''));
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Не удалось выполнить запрос.');
  }

  return data;
}
