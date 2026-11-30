document.addEventListener('DOMContentLoaded', () => {
    const DEMO_EMAIL = 'aulas@aprendermais.example';

    /* ----------------------------------------------------------------------
       1. Menu mobile acessível
       ---------------------------------------------------------------------- */
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    const navLinks = document.querySelectorAll('.nav-link');

    function closeMenu() {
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

        navLinks.forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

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

    if (compatibilityForm && checkerResult) {
        compatibilityForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const nivel = checkNivel.value;
            const disciplina = checkDisciplina.value;

            if (!nivel || !disciplina) {
                checkerResult.hidden = false;
                checkerResult.className = 'checker-result is-nomatch';
                checkerResult.innerHTML =
                    '<strong>Selecione as duas opções acima</strong> para verificar se o atendimento corresponde ao perfil do estudante.';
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

                // Sincroniza automaticamente com o montador de mensagem
                syncBuilderFromChecker(labelNivel, labelDisciplina);

                checkerResult.className = 'checker-result is-match';
                checkerResult.innerHTML = `
                    <strong>Ótima notícia: a professora Marina Costa atende a esse perfil!</strong><br>
                    Oferecemos apoio em <strong>${labelDisciplina}</strong> para o <strong>${labelNivel}</strong>, nas modalidades Online (R$ 50/h) ou Presencial (R$ 65/h).
                    <a href="#solicitar">Ir para o contato e consultar disponibilidade →</a>
                `;
            } else {
                const motivos = [];
                if (!nivelAtendido) {
                    motivos.push('o atendimento atual é voltado apenas para Ensino Fundamental II e Ensino Médio');
                }
                if (!disciplinaAtendida) {
                    motivos.push('as aulas abrangem exclusivamente Matemática e Física');
                }

                checkerResult.className = 'checker-result is-nomatch';
                checkerResult.innerHTML = `
                    <strong>No momento, este perfil está fora do escopo atendido.</strong><br>
                    Motivo: ${motivos.join(' e ')}. Caso queira tirar alguma dúvida, você pode consultar o contato demonstrativo abaixo.
                `;
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. Montador de Mensagem de Contato (sem agendamento automático)
       ---------------------------------------------------------------------- */
    const msgEtapa = document.getElementById('msgEtapa');
    const msgDisciplina = document.getElementById('msgDisciplina');
    const msgModalidade = document.getElementById('msgModalidade');
    const msgTurno = document.getElementById('msgTurno');
    const messagePreview = document.getElementById('messagePreview');
    const mailtoLink = document.getElementById('mailtoLink');
    const copyMessageBtn = document.getElementById('copyMessageBtn');
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const selectModalityBtns = document.querySelectorAll('.select-modality-btn');

    function syncBuilderFromChecker(etapaLabel, disciplinaLabel) {
        if (msgEtapa) msgEtapa.value = etapaLabel;
        if (msgDisciplina) msgDisciplina.value = disciplinaLabel;
        updateMessagePreview();
    }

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
            'Aguardo seu retorno para confirmarmos os horários disponíveis. Obrigado(a)!'
        ].join('\n');

        messagePreview.value = text;

        const subject = encodeURIComponent(`Solicitação de Aula Particular - ${disciplina}`);
        const body = encodeURIComponent(text);
        mailtoLink.href = `mailto:${DEMO_EMAIL}?subject=${subject}&body=${body}`;
    }

    [msgEtapa, msgDisciplina, msgModalidade, msgTurno].forEach((field) => {
        if (field) {
            field.addEventListener('change', updateMessagePreview);
        }
    });

    selectModalityBtns.forEach((button) => {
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
       4. Copiar texto / e-mail com notificação Toast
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
        }, 3000);
    }

    async function copyToClipboard(text, successMsg) {
        try {
            await navigator.clipboard.writeText(text);
            showToast(successMsg);
        } catch {
            // Fallback simples caso o navegador bloqueie clipboard em contexto sem HTTPS
            const tempInput = document.createElement('textarea');
            tempInput.value = text;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand('copy');
            document.body.removeChild(tempInput);
            showToast(successMsg);
        }
    }

    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', () => {
            copyToClipboard(DEMO_EMAIL, 'E-mail demonstrativo copiado!');
        });
    }

    if (copyMessageBtn && messagePreview) {
        copyMessageBtn.addEventListener('click', () => {
            copyToClipboard(messagePreview.value, 'Mensagem pronta copiada!');
        });
    }

    /* ----------------------------------------------------------------------
       5. Acordeão de Perguntas Frequentes (FAQ)
       ---------------------------------------------------------------------- */
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach((button) => {
        button.addEventListener('click', () => {
            const isExpanded = button.getAttribute('aria-expanded') === 'true';
            const answer = button.nextElementSibling;

            // Fecha os demais itens para manter o visual organizado
            faqQuestions.forEach((otherBtn) => {
                otherBtn.setAttribute('aria-expanded', 'false');
                if (otherBtn.nextElementSibling) {
                    otherBtn.nextElementSibling.hidden = true;
                }
            });

            if (!isExpanded && answer) {
                button.setAttribute('aria-expanded', 'true');
                answer.hidden = false;
            }
        });
    });

    /* ----------------------------------------------------------------------
       6. Botão "Voltar ao topo" & Destaque de navegação (Scroll Spy)
       ---------------------------------------------------------------------- */
    const backToTopBtn = document.getElementById('backToTop');
    const sections = document.querySelectorAll('main section[id]');

    function handleScroll() {
        const scrollY = window.scrollY;

        if (backToTopBtn) {
            backToTopBtn.hidden = scrollY < 420;
        }

        sections.forEach((section) => {
            const top = section.offsetTop - 120;
            const bottom = top + section.offsetHeight;
            const id = section.getAttribute('id');
            const correspondingLink = document.querySelector(`.nav-link[href="#${id}"]`);

            if (correspondingLink && !correspondingLink.classList.contains('nav-cta')) {
                if (scrollY >= top && scrollY < bottom) {
                    correspondingLink.classList.add('active');
                } else {
                    correspondingLink.classList.remove('active');
                }
            }
        });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ----------------------------------------------------------------------
       7. Animação suave de entrada dos elementos
       ---------------------------------------------------------------------- */
    const revealElements = document.querySelectorAll('.reveal');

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
            { threshold: 0.12 }
        );

        revealElements.forEach((el) => observer.observe(el));
    } else {
        revealElements.forEach((el) => el.classList.add('is-visible'));
    }
});