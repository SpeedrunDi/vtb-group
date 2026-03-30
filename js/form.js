/* ============================================
   VTB GROUP — Form Validation & Submission
   Sends data to Cloudflare Worker → Telegram
   ============================================ */

(function () {
    'use strict';

    // CHANGE THIS to your deployed Cloudflare Worker URL
    const WORKER_URL = 'https://your-worker.your-subdomain.workers.dev/api/contact';

    const TOPIC_LABELS = {
        monolith: 'Монолитные работы',
        welding: 'Сварочные работы',
        mounting: 'Болтовой монтаж',
        masonry: 'Кладочные работы',
        electrical: 'Электромонтаж',
        plumbing: 'Сантехника',
        other: 'Другое',
    };

    function initForm() {
        const form = document.getElementById('contactForm');
        if (!form) return;

        const phoneInput = document.getElementById('phone');

        if (phoneInput) {
            phoneInput.addEventListener('input', handlePhoneInput);
            phoneInput.addEventListener('focus', function () {
                if (!this.value) this.value = '+996 ';
            });
        }

        form.addEventListener('submit', handleSubmit);
    }

    /* --- Phone Mask --- */
    function handlePhoneInput(e) {
        const input = e.target;
        let value = input.value.replace(/\D/g, '');

        if (!value.startsWith('996')) {
            value = '996' + value.replace(/^996/, '');
        }

        value = value.substring(0, 12);

        let formatted = '+996';
        if (value.length > 3) {
            formatted += ' (' + value.substring(3, 6);
        }
        if (value.length > 6) {
            formatted += ') ' + value.substring(6, 9);
        }
        if (value.length > 9) {
            formatted += '-' + value.substring(9, 12);
        }

        input.value = formatted;
    }

    /* --- Validation --- */
    function validateForm(form) {
        const errors = [];
        const topicEl = form.querySelector('#topic');
        const nameEl = form.querySelector('#name');
        const phoneEl = form.querySelector('#phone');

        form.querySelectorAll('.error').forEach(function (el) {
            el.classList.remove('error');
        });

        if (!topicEl.value) {
            topicEl.classList.add('error');
            errors.push('Выберите тему обращения');
        }

        if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
            nameEl.classList.add('error');
            errors.push('Введите имя (минимум 2 символа)');
        }

        const phoneDigits = phoneEl.value.replace(/\D/g, '');
        if (phoneDigits.length < 12) {
            phoneEl.classList.add('error');
            errors.push('Введите корректный номер телефона');
        }

        return errors;
    }

    /* --- Submit --- */
    function handleSubmit(e) {
        e.preventDefault();

        const form = e.target;
        const submitBtn = document.getElementById('submitBtn');
        const textEl = submitBtn.querySelector('.form__submit-text');
        const loadingEl = submitBtn.querySelector('.form__submit-loading');
        const successEl = submitBtn.querySelector('.form__submit-success');
        const errorEl = document.getElementById('formError');
        const successMsg = document.getElementById('formSuccess');

        errorEl.hidden = true;
        successMsg.hidden = true;

        const errors = validateForm(form);
        if (errors.length > 0) {
            errorEl.textContent = errors[0];
            errorEl.hidden = false;
            return;
        }

        const topicValue = form.querySelector('#topic').value;
        const data = {
            topic: TOPIC_LABELS[topicValue] || topicValue,
            name: form.querySelector('#name').value.trim(),
            phone: form.querySelector('#phone').value.trim(),
            message: form.querySelector('#message').value.trim(),
        };

        textEl.hidden = true;
        loadingEl.hidden = false;
        submitBtn.disabled = true;

        fetch(WORKER_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        })
            .then(function (response) {
                if (!response.ok) throw new Error('Server error');
                return response.json();
            })
            .then(function () {
                loadingEl.hidden = true;
                successEl.hidden = false;
                successMsg.hidden = false;
                form.reset();

                setTimeout(function () {
                    successEl.hidden = true;
                    textEl.hidden = false;
                    submitBtn.disabled = false;
                }, 10000);
            })
            .catch(function () {
                loadingEl.hidden = true;
                textEl.hidden = false;
                submitBtn.disabled = false;
                errorEl.textContent = 'Не удалось отправить. Попробуйте позже или свяжитесь по телефону.';
                errorEl.hidden = false;
            });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initForm);
    } else {
        initForm();
    }
})();
