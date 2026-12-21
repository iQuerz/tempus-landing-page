// FAQ Accordion functionality
function toggleAccordion(trigger) {
    const content = trigger.nextElementSibling;
    const isActive = trigger.classList.contains('active');

    document.querySelectorAll('.accordion-trigger').forEach((btn) => {
        btn.classList.remove('active');
        btn.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('.accordion-content').forEach((panel) => {
        panel.classList.remove('active');
        panel.style.maxHeight = null;
    });

    if (!isActive) {
        trigger.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        content.classList.add('active');
        content.style.maxHeight = content.scrollHeight + 'px';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Mobile navbar toggle
    const navbarToggle = document.getElementById('navbarToggle');
    const navbarMenu = document.getElementById('navbarMenu');

    function closeMobileMenu() {
        if (navbarMenu && navbarToggle) {
            navbarMenu.classList.remove('is-open');
            navbarToggle.setAttribute('aria-expanded', 'false');
        }
    }

    if (navbarToggle && navbarMenu) {
        navbarToggle.addEventListener('click', () => {
            const isOpen = navbarMenu.classList.toggle('is-open');
            navbarToggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            closeMobileMenu();

            if (targetId === '#') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const isHighlightTarget = targetElement.classList.contains('pricing-highlight-box');
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: isHighlightTarget ? 'center' : 'start'
                });

                if (isHighlightTarget) {
                    targetElement.classList.remove('is-highlighted');
                    void targetElement.offsetWidth;
                    targetElement.classList.add('is-highlighted');
                }
            }
        });
    });

    // Hero video playback
    const videoContainer = document.getElementById('heroVideoContainer');
    const video = document.getElementById('tempusVideo');
    const playOverlay = document.getElementById('playOverlay');

    if (videoContainer && video && playOverlay) {
        let hasStarted = false;

        videoContainer.addEventListener('click', () => {
            if (hasStarted) return;
            hasStarted = true;

            playOverlay.style.display = 'none';
            video.controls = true;

            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {});
            }

            const requestFs =
                video.requestFullscreen ||
                video.webkitRequestFullscreen ||
                video.msRequestFullscreen;

            if (requestFs) {
                try {
                    const fsResult = requestFs.call(video);
                    if (fsResult && typeof fsResult.catch === 'function') {
                        fsResult.catch(() => {});
                    }
                } catch (_) {
                    // Fallback to inline playback if fullscreen is blocked
                }
            }
        });
    }

    // Trial request & confirmation modals
    const loadedAt = Date.now();
    const trialModal = document.getElementById('trial-modal');
    const confirmModal = document.getElementById('trial-confirm-modal');
    const openModalButtons = document.querySelectorAll('.trial-modal-button');
    const closeTrialModalBtn = document.getElementById('closeTrialModal');
    const trialForm = document.getElementById('trial-form');
    const submitBtn = document.getElementById('trial-submit-btn');
    const formError = document.getElementById('trial-form-error');

    function openTrialModal() {
        closeMobileMenu();
        if (formError) formError.hidden = true;
        if (trialModal) trialModal.style.display = 'block';
    }

    function closeTrialModal() {
        if (trialModal) trialModal.style.display = 'none';
    }

    function closeConfirmModal() {
        if (confirmModal) confirmModal.style.display = 'none';
    }

    openModalButtons.forEach((button) => {
        if (!button.closest('#trial-form')) {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                openTrialModal();
            });
        }
    });

    if (closeTrialModalBtn) {
        closeTrialModalBtn.addEventListener('click', closeTrialModal);
    }

    // Attach confirm modal close listeners once
    if (confirmModal) {
        confirmModal.querySelectorAll('.close-confirm-modal').forEach((btn) => {
            btn.addEventListener('click', closeConfirmModal);
        });
    }

    window.addEventListener('click', (event) => {
        if (event.target === trialModal) closeTrialModal();
        if (event.target === confirmModal) closeConfirmModal();
    });

    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeTrialModal();
            closeConfirmModal();
            closeMobileMenu();
        }
    });

    if (trialForm && submitBtn) {
        const defaultBtnText = submitBtn.textContent;

        trialForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (formError) formError.hidden = true;

            const payload = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                company: document.getElementById('company').value.trim(),
                loadedAt,
                address: document.getElementById('address').value,
                company_website: document.getElementById('company_website').value
            };

            submitBtn.disabled = true;
            submitBtn.textContent = 'Slanje...';

            try {
                const res = await fetch('https://tempus-contact-modal.rasicdnikola.workers.dev', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`);
                }

                closeTrialModal();
                trialForm.reset();
                if (confirmModal) confirmModal.style.display = 'block';
            } catch (_) {
                if (formError) formError.hidden = false;
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = defaultBtnText;
            }
        });
    }
});
