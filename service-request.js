(() => {
    const services = {
        design: {
            title: 'Подбор с дизайнером',
            summary: 'Дизайнер поможет подобрать покрытие под интерьер, размеры стены и бюджет.',
            includes: [
                'Обсудим комнату, стиль и пожелания.',
                'Подберём подходящие обои, фрески, панно или панели.',
                'Подскажем, как сочетать оттенки и фактуры.'
            ]
        },
        preview: {
            title: 'ИИ-примерка',
            summary: 'Посмотрите, как выбранное покрытие может выглядеть на вашей стене.',
            includes: [
                'Пришлите фото стены и укажите выбранный декор.',
                'Подготовим визуализацию покрытия в вашей комнате.',
                'По визуализации можно обсудить цвет, рисунок и масштаб.'
            ]
        },
        rent: {
            title: 'Аренда каталога',
            summary: 'Уточните условия аренды, чтобы сравнить образцы при вашем освещении.',
            includes: []
        },
        install: {
            title: 'Монтаж',
            summary: 'Обсудим монтаж выбранных покрытий. Можно уточнить подбор и установку плинтусов.',
            includes: []
        }
    };
    const dialog = document.getElementById('service-dialog');
    const title = document.getElementById('service-dialog-title');
    const overview = document.getElementById('service-overview');
    const form = document.getElementById('service-request');
    const apply = document.getElementById('service-apply');
    const contact = document.getElementById('service-address-field');
    const contactLabel = document.getElementById('service-address-label');
    const note = document.getElementById('service-send-note');
    const send = document.getElementById('service-send');
    const consultationEndpoint = form.dataset.consultationEndpoint;
    const fields = form.elements;
    const requestParams = new URLSearchParams(location.search);
    const requestContext = document.getElementById('service-request-context');
    const cartRequest = requestParams.get('request') === 'cart';
    const productTitle = requestParams.get('product')?.trim().slice(0, 180);
    const productSource = requestParams.get('source');
    const validSource = /^(fresco|wallpaper|panel|room-reform)\.html\?/.test(productSource || '');
    const cartItems = cartRequest ? readShopCart() : [];
    const requestDetails = cartRequest ? [...cartItems.map(item => {
        const price = shopCartUnitPrice(item);
        return [
            item.title, item.sku && 'Артикул ' + item.sku,
            item.size || (item.width && item.height && item.width + ' × ' + item.height + ' см'),
            item.texture, item.color, item.quantity + ' шт.',
            price?.amount ? shopMoney(Math.round(price.amount * 100) * item.quantity / 100, price.from)
                : item.priceLabel || 'Цена по запросу',
            item.profiles && 'Профили: ' + item.profiles, item.options
        ].filter(Boolean).join(' · ');
    }), cartItems.length && 'Предварительно за товары: ' + shopCartPricing(cartItems).label].filter(Boolean).join('\r\n') : [
        requestParams.get('details')?.trim().slice(0, 1800) || productTitle,
        validSource && new URL(productSource, location.href).href
    ].filter(Boolean).join('\r\n');
    const options = document.getElementById('service-options');
    const error = document.getElementById('service-choice-error');
    const picks = document.getElementById('service-picks');
    const questionField = document.getElementById('service-question-field');
    const commentField = document.getElementById('service-comment-field');
    const back = document.getElementById('service-back');
    let activeService;
    let questionMode = false;
    let consultationMode = false;
    let sending = false;

    let openHint = null;

    function closeHint() {
        if (!openHint) return;
        openHint.setAttribute('aria-expanded', 'false');
        openHint = null;
    }

    for (const [key, service] of Object.entries(services)) {
        const option = document.createElement('div');
        option.className = 'service-option';
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.name = 'services';
        input.value = key;
        label.append(input, service.title);

        const hint = document.createElement('span');
        hint.className = 'service-hint';
        hint.id = 'service-hint-' + key;
        hint.textContent = service.summary;

        const info = document.createElement('button');
        info.type = 'button';
        info.className = 'service-info';
        info.textContent = 'i';
        info.setAttribute('aria-label', 'Что входит: ' + service.title);
        info.setAttribute('aria-controls', hint.id);
        info.setAttribute('aria-expanded', 'false');
        info.addEventListener('click', () => {
            const wasOpen = openHint === info;
            closeHint();
            if (!wasOpen) {
                info.setAttribute('aria-expanded', 'true');
                openHint = info;
            }
        });
        option.append(label, info, hint);
        options.append(option);
    }

    dialog.addEventListener('click', event => {
        if (!event.target.closest('.service-info')) closeHint();
    });
    dialog.addEventListener('keydown', event => {
        if (event.key === 'Escape' && openHint) {
            event.preventDefault();
            closeHint();
        }
    });
    dialog.addEventListener('close', closeHint);

    function selectedServices() {
        return [...options.querySelectorAll('input:checked')].map(input => services[input.value].title);
    }

    function syncOptions() {
        error.hidden = true;
        const preview = options.querySelector('[value="preview"]');
        const online = consultationMode && Boolean(consultationEndpoint);
        send.textContent = online ? 'Отправить заявку' : 'Открыть письмо';
        if (online) {
            note.textContent = 'Дизайнер использует эти данные, чтобы ответить на вашу заявку.';
            return;
        }
        note.textContent = !questionMode && !consultationMode && preview.checked
            ? 'Откроется черновик письма. Приложите фото стены для ИИ-примерки и отправьте письмо.'
            : 'Откроется черновик письма. Отправьте его из почтового приложения.';
    }
    options.addEventListener('change', syncOptions);

    function syncContact() {
        const method = fields.method.value;
        const needsAddress = ['Telegram', 'Почта'].includes(method);
        contact.hidden = !needsAddress;
        fields.address.disabled = !needsAddress;
        fields.address.required = needsAddress;
        fields.address.type = method === 'Почта' ? 'email' : 'text';
        contactLabel.textContent = method === 'Почта' ? 'Адрес электронной почты' : 'Имя пользователя в Telegram';
        fields.address.placeholder = method === 'Telegram' ? '@username' : '';
    }

    document.querySelectorAll('[data-service-dialog]').forEach(link => {
        link.addEventListener('click', event => {
            if (typeof dialog.showModal !== 'function') return;
            event.preventDefault();
            const key = link.dataset.serviceDialog;
            questionMode = key === 'question';
            consultationMode = key === 'consultation';
            const directForm = questionMode || consultationMode;
            picks.hidden = directForm;
            picks.disabled = directForm;
            questionField.hidden = !questionMode;
            fields.question.disabled = !questionMode;
            commentField.hidden = questionMode;
            fields.comment.disabled = questionMode;
            back.hidden = directForm;

            if (questionMode) {
                title.textContent = 'Вопрос дизайнеру';
            } else if (consultationMode) {
                title.textContent = cartRequest ? 'Оформление заказа' : 'Получить консультацию';
            } else {
                const service = services[key];
                activeService = service;
                title.textContent = service.title;
                options.querySelector('[value="' + key + '"]').checked = true;
                document.getElementById('service-summary').textContent = service.summary;
                document.getElementById('service-includes').replaceChildren(...service.includes.map(text => {
                    const li = document.createElement('li');
                    li.textContent = text;
                    return li;
                }));
            }
            overview.hidden = directForm;
            form.hidden = !directForm;
            requestContext.hidden = !consultationMode || (!cartItems.length && !productTitle);
            requestContext.textContent = cartRequest ? cartItems.map(item => item.title + ' × ' + item.quantity).join(', ')
                : productTitle || '';
            fields.phone.setCustomValidity('');
            fields.name.setCustomValidity('');
            fields.question.setCustomValidity('');
            syncContact();
            syncOptions();
            dialog.showModal();
            if (questionMode) fields.question.focus();
            if (consultationMode) fields.name.focus();
        });
    });

    apply.addEventListener('click', () => {
        title.textContent = 'Заявка на услуги';
        overview.hidden = true;
        form.hidden = false;
        fields.name.focus();
    });
    back.addEventListener('click', () => {
        title.textContent = activeService.title;
        form.hidden = true;
        overview.hidden = false;
        apply.focus();
    });
    fields.method.addEventListener('change', syncContact);
    fields.phone.addEventListener('input', () => fields.phone.setCustomValidity(''));
    fields.name.addEventListener('input', () => fields.name.setCustomValidity(''));

    fields.question.addEventListener('input', () => fields.question.setCustomValidity(''));

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (sending) return;
        const selected = selectedServices();
        if (!questionMode && !consultationMode && !selected.length) {
            error.hidden = false;
            options.querySelector('input').focus();
            return;
        }
        const question = fields.question.value.trim();
        if (questionMode && !question) {
            fields.question.setCustomValidity('Напишите, с чем нужна помощь.');
            fields.question.reportValidity();
            return;
        }
        const phone = fields.phone.value.trim();
        const digits = phone.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 15) {
            fields.phone.setCustomValidity('Введите номер телефона с кодом города или страны.');
            fields.phone.reportValidity();
            return;
        }
        const name = fields.name.value.trim();
        if (!name) {
            fields.name.setCustomValidity('Введите ваше имя.');
            fields.name.reportValidity();
            return;
        }
        const serviceSubject = selected.length === 1 ? selected[0] : 'заявка на услуги';
        const subject = cartRequest && consultationMode ? 'заказ из корзины' : questionMode ? 'вопрос дизайнеру' :
            consultationMode ? 'запрос консультации' : serviceSubject;
        if (consultationMode && consultationEndpoint) {
            const application = new FormData(form);
            application.set('name', name);
            application.set('phone', phone);
            application.set('request', subject);
            if (consultationMode && requestDetails) application.set('details', requestDetails);
            sending = true;
            send.disabled = true;
            note.textContent = 'Отправляем заявку…';
            try {
                const response = await fetch(consultationEndpoint, {
                    method: 'POST',
                    headers: {Accept: 'application/json'},
                    body: application
                });
                if (!response.ok) throw new Error('Request failed');
                form.reset();
                syncContact();
                note.textContent = 'Заявка отправлена дизайнеру.';
            } catch {
                note.textContent = 'Заявку не удалось отправить. Проверьте подключение и повторите попытку.';
            } finally {
                sending = false;
                send.disabled = false;
            }
            return;
        }
        const body = [
            questionMode ? 'Вопрос: ' + question : consultationMode ? 'Запрос консультации' : 'Услуги: ' + selected.join(', '),
            'Имя: ' + name,
            'Телефон: ' + phone,
            'Удобный способ связи: ' + fields.method.value,
            !fields.address.disabled && contactLabel.textContent + ': ' + fields.address.value.trim(),
            !questionMode && fields.comment.value.trim() && 'Комментарий: ' + fields.comment.value.trim(),
            consultationMode && requestDetails
        ].filter(Boolean).join('\r\n');
        const draft = document.createElement('a');
        draft.href = 'mailto:lili.mulahanova@yandex.ru?subject=' +
            encodeURIComponent('Panorama Decor — ' + subject) + '&body=' + encodeURIComponent(body);
        draft.click();
    });

    if (requestParams.get('consultation') === '1') {
        document.querySelector('[data-service-dialog="consultation"]')?.click();
    }
})();
