const catalogRequestDialog = document.getElementById('catalog-request-dialog');
const catalogRequestForm = document.getElementById('catalog-request');
const catalogRequestTitle = document.getElementById('catalog-request-title');
const requestFields = catalogRequestForm.elements;
const catalogContact = document.getElementById('catalog-contact-field');

for (const button of document.querySelectorAll('[data-catalog-request]')) {
    button.addEventListener('click', () => {
        catalogRequestForm.reset();
        syncRequestContact();
        requestFields.phone.setCustomValidity('');
        catalogRequestTitle.textContent = button.dataset.catalogRequest === 'custom'
            ? 'Фреска или панно по вашему изображению'
            : 'Заявка на подбор с дизайнером';
        catalogRequestDialog.showModal();
        requestFields.name.focus();
    });
}

function syncRequestContact() {
    const method = requestFields.method.value;
    const byEmail = method === 'По электронной почте';
    const needsContact = method !== 'По телефону';
    catalogContact.hidden = !needsContact;
    requestFields.contact.disabled = !needsContact;
    requestFields.contact.required = needsContact;
    requestFields.contact.type = byEmail ? 'email' : 'text';
    catalogContact.firstElementChild.textContent = byEmail ? 'Электронная почта' : 'Имя пользователя в Telegram';
}

requestFields.method.addEventListener('change', syncRequestContact);
requestFields.phone.addEventListener('input', () => requestFields.phone.setCustomValidity(''));
catalogRequestForm.addEventListener('submit', event => {
    event.preventDefault();
    const phone = requestFields.phone.value.trim();
    if (!/^\d{10,15}$/.test(phone.replace(/\D/g, ''))) {
        requestFields.phone.setCustomValidity('Укажите телефон с кодом города или страны.');
        requestFields.phone.reportValidity();
        return;
    }
    const lines = [
        'Имя: ' + requestFields.name.value.trim(),
        'Телефон: ' + phone,
        'Связаться: ' + requestFields.method.value,
        !requestFields.contact.disabled && requestFields.contact.value.trim(),
        requestFields.comment.value.trim()
    ].filter(Boolean);
    location.href = 'mailto:lili.mulahanova@yandex.ru?subject=' + encodeURIComponent('Panorama Decor — ' + catalogRequestTitle.textContent) +
        '&body=' + encodeURIComponent(lines.join('\r\n'));
});
