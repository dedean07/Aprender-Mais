document.addEventListener('DOMContentLoaded', () => {
    const DEMO_EMAIL = 'aulas@aprendermais.example';

    /* ----------------------------------------------------------------------
       1. Menu mobile acessível
       ---------------------------------------------------------------------- */
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    const navLinks = document.querySelectorAll('.nav-link');

    function closeMenu() {
        if (!mainNav || !menuToggle) return;
        mainNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
    }

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = mainNav.classList.toggle('is-open');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            menuToggle.setAttribute(
                'aria-label',
                isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
            );
        });

        navLinks.forEach((link) => link.addEventListener('click', closeMenu));

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
                closeMenu();
            }
        });
    }

    /* ----------------------------------------------------------------------
       2. Verificador de compatibilidade (Público e Disciplinas)
       ---------------------------------------------------------------------- */
    const compatibilityForm = document.getElementById('compatibilityForm');
    const checkNivel = document.getElementById('checkNivel');
    const checkDisciplina = document.getElementById('checkDisciplina');
    const checkerResult = document.getElementById('checkerResult');

    const msgEtapa = document.getElementById('msgEtapa');
    const msgDisciplina = document.getElementById('msgDisciplina');
    const msgModalidade = document.getElementById('msgModalidade');
    const msgTurno = document.getElementById('msgTurno');
    const messagePreview = document.getElementById('messagePreview');
    const mailtoLink = document.getElementById('mailtoLink');

    function updateMessagePreview() {
        if (!messagePreview || !mailtoLink) return;

        const etapa = msgEtapa.value;
        const disciplina = msgDisciplina.value;
        const modalidade = msgModalidade.value;
        const turno = msgTurno.value;

        const text = [
            'Olá, professora Marina Costa!',
            `Gostaria de consultar sua disponibilidade para aulas particulares de ${disciplina} (${etapa}).`,
            `Tenho interesse na modalidade ${modalidade}, de preferência de segunda a sexta, ${turno}.`,
            'Aguardo seu retorno para confirmarmos os horários livres. Obrigado(a)!'
        ].join('\n');

        messagePreview.value = text;

        const subject = encodeURIComponent(`Solicitação de Aula Particular — ${disciplina}`);
        const body = encodeURIComponent(text);
        mailtoLink.href = `mailto:${DEMO_EMAIL}?subject=${subject}&body=${body}`;
    }

    if (compatibilityForm && checkerResult) {
        compatibilityForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const nivel = checkNivel.value;
            const disciplina = checkDisciplina.value;

            if (!nivel || !disciplina) {
                checkerResult.hidden = false;
                checkerResult.className = 'checker-result is-nomatch';
                checkerResult.innerHTML =
                    '<strong>Selecione a etapa escolar e a disciplina</strong> para verificar se a professora atende ao perfil do estudante.';
                return;
            }

            const nivelAtendido = nivel === 'fundamental2' || nivel === 'medio';
            const disciplinaAtendida =
                disciplina === 'matematica' ||
                disciplina === 'fisica' ||
                disciplina === 'ambas';

            checkerResult.hidden = false;

            if (nivelAtendido && disciplinaAtendida) {
                const labelNivel =
                    nivel === 'fundamental2' ? 'Ensino Fundamental II' : 'Ensino Médio';
                const labelDisciplina =
                    disciplina === 'matematica'
                        ? 'Matemática'
                        : disciplina === 'fisica'
                            ? 'Física'
                            : 'Matemática e Física';

                if (msgEtapa) msgEtapa.value = labelNivel;
                if (msgDisciplina) msgDisciplina.value = labelDisciplina;
                updateMessagePreview();

                checkerResult.className = 'checker-result is-match';
                checkerResult.innerHTML = `
                    <strong>Perfil atendido pela professora Marina Costa.</strong><br>
                    Há aulas individuais de <strong>${labelDisciplina}</strong> para o <strong>${labelNivel}</strong>, nas modalidades Online (R$ 50/h) ou Presencial no Espaço Aprender (R$ 65/h).<br>
                    <a href="#solicitar">Ir para a solicitação e consultar horários →</a>
                `;
            } else {
                const motivos = [];
                if (!nivelAtendido) {
                    motivos.push('o atendimento atual é exclusivo para Ensino Fundamental II e Ensino Médio');
                }
                if (!disciplinaAtendida) {
                    motivos.push('as aulas contemplam apenas Matemática e Física');
                }

                checkerResult.className = 'checker-result is-nomatch';
                checkerResult.innerHTML = `
                    <strong>Este perfil está fora do atendimento atual.</strong><br>
                    Observação: ${motivos.join(' e ')}.
                `;
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. Montador de Mensagem e Seleção de Modalidade
       ---------------------------------------------------------------------- */
    [msgEtapa, msgDisciplina, msgModalidade, msgTurno].forEach((field) => {
        if (field) field.addEventListener('change', updateMessagePreview);
    });

    document.querySelectorAll('.select-modality-btn').forEach((button) => {
        button.addEventListener('click', () => {
            const chosen = button.getAttribute('data-modality');
            if (msgModalidade && chosen) {
                msgModalidade.value = chosen;
                updateMessagePreview();
            }
            document.getElementById('solicitar')?.scrollIntoView({ behavior: 'smooth' });
        });
    });

    updateMessagePreview();

    /* ----------------------------------------------------------------------
       4. Copiar texto / e-mail com Toast
       ---------------------------------------------------------------------- */
    const toast = document.getElementById('toast');
    let toastTimer = null;

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.hidden = true;
        }, 2800);
    }

    async function copyToClipboard(text, successMsg) {
        try {
            await navigator.clipboard.writeText(text);
            showToast(successMsg);
        } catch {
            const temp = document.createElement('textarea');
            temp.value = text;
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
            showToast(successMsg);
        }
    }

    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const copyMessageBtn = document.getElementById('copyMessageBtn');

    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', () => {
            copyToClipboard(DEMO_EMAIL, 'E-mail demonstrativo copiado.');
        });
    }

    if (copyMessageBtn && messagePreview) {
        copyMessageBtn.addEventListener('click', () => {
            copyToClipboard(messagePreview.value, 'Rascunho da mensagem copiado.');
        });
    }

    /* ----------------------------------------------------------------------
       5. Acordeão de Dúvidas Frequentes
       ---------------------------------------------------------------------- */
    const faqTriggers = document.querySelectorAll('.faq-trigger');

    faqTriggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const expanded = trigger.getAttribute('aria-expanded') === 'true';
            const content = trigger.nextElementSibling;

            faqTriggers.forEach((other) => {
                other.setAttribute('aria-expanded', 'false');
                if (other.nextElementSibling) other.nextElementSibling.hidden = true;
            });

            if (!expanded && content) {
                trigger.setAttribute('aria-expanded', 'true');
                content.hidden = false;
            }
        });
    });

    /* ----------------------------------------------------------------------
       6. Scroll Spy & Botão Voltar ao Topo
       ---------------------------------------------------------------------- */
    const backToTopBtn = document.getElementById('backToTop');
    const sections = document.querySelectorAll('main section[id]');

    function onScroll() {
        const y = window.scrollY;
        if (backToTopBtn) backToTopBtn.hidden = y < 440;

        sections.forEach((section) => {
            const top = section.offsetTop - 130;
            const bottom = top + section.offsetHeight;
            const id = section.getAttribute('id');
            const link = document.querySelector(`.nav-link[href="#${id}"]`);

            if (link && !link.classList.contains('nav-cta')) {
                link.classList.toggle('active', y >= top && y < bottom);
            }
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ----------------------------------------------------------------------
       7. Revelação Sutil na Rolagem
       ---------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 }
        );
        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }
});