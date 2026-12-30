(function () {
    const LEGAL_DOCS = {
        privacy: {
            title: 'Privacy Policy',
            html: `
                <p><strong>Last updated:</strong> December 28, 2026 &#8226; <strong>Owner:</strong> Tub Corporation (mapsbytub Translation Portal).</p>
                <h3>1. Data Controller:</h3>
                <ul>
                    <li><strong>Controller:</strong> MCM Tuber (creator of <strong>MCM Tuber (Minecraft Maps) / mapsbytub</strong> and lead administrator) for a personal, non-profit project.</li>
                    <li><strong>Contact email:</strong> tubgamesdev@gmail.com</li>
                </ul>
                <p>
                    mapsbytub Translator Portal does not sell data or conduct commercial activity. Data is processed solely to manage your account and the translation portal. We will never ask for passwords, addresses, or payment details via email, chat, or private messages.
                </p>
                <h3>2. What Data Do We Store?</h3>
                <ul>
                    <li><strong>Email address:</strong> required to sign in and verify your account. Verification and password reset emails are sent by <strong>Firebase</strong>.</li>
                    <li><strong>Password:</strong> required to sign in; handled through Firebase authentication mechanisms (not in plain text). We recommend using a strong, unique password.</li>
                    <li><strong>Profile:</strong> public display name visible to registered users when suggesting translations. We use usernames to distinguish each user. There couldn't be two or more users with the same username.</li>
                    <li><strong>Account metadata:</strong> creation/verification date and last sign-in date/time (single session: signing in on another device logs out the previous session).</li>
                </ul>
                <p>
                    We do not persistently store IP addresses, phone numbers, connections to Google or other accounts, or detailed browser or network data in our user database (without prejudice to ephemeral security/transport logs inherent to the infrastructure).
                </p>
                <h3>3. How Is It Used?</h3>
                <ul>
                    <li>Authenticate and maintain your account.</li>
                    <li>Display your public display name (editable at any time) on suggestions.</li>
                    <li>Moderate content and protect the platform against abuse.</li>
                </ul>
                <p>We do not use your data for advertising or sell it to third parties.</p>
                <h3>4. Legal Bases:</h3>
                <ul>
                    <li><strong>GDPR Art. 6.1(b) (Performance of a service):</strong> account, authentication, public attribution name, and suggestion management.</li>
                    <li><strong>GDPR Art. 6.1(f) (Legitimate interests):</strong> moderation, abuse prevention, and portal security.</li>
                </ul>
                <h3>5. Retention and Translations:</h3>
                <p>
                    We retain account data while the account is active. When you delete your account, personal data associated with it is erased; translation suggestions already integrated may be kept anonymized or without identifying links so as not to break the project's history. If personal data or unlawful/inappropriate content (threats, spam, hate speech, etc.) is detected in a string, it will be removed and appropriate measures will be taken.
                </p>
                <h3>6. Infrastructure and International Transfers:</h3>
                <p>
                    The site is published via <strong>GitHub Pages</strong>, and account/authentication data is managed with <strong>Firebase</strong>. Direct access to the database and repository is restricted to the full administrator (1 person). Using these providers may involve international data transfers subject to applicable safeguards.
                </p>
                <h3>7. Local Storage:</h3>
                <p>
                    We do not use advertising or tracking cookies. We only use essential local storage (such as <em>localStorage</em> or session data) to keep your session active on the device.
                </p>
                <h3>8. Your Rights:</h3>
                <p>
                    You can exercise your rights of access, rectification, erasure, restriction, objection, and data portability from your profile or by emailing <strong>tubgamesdev@gmail.com</strong>. You may also lodge a complaint with the <strong>Spanish Data Protection Agency (AEPD)</strong> or the competent authority in your country.
                </p>
                <h3>9. Minors:</h3>
                <p>
                    This service is intended for individuals aged at least <strong>14</strong>. If an account is found to belong to someone under that age without valid authorization, it will be suspended or disabled.
                </p>
                <h3>10. Changes:</h3>
                <p>
                    Tub Corporation may update this policy and will indicate the new update date and relevant changes on the portal.
                </p>
                <h3>11. Questions:</h3>
                <p>
                    For any inquiries, email us at <strong>tubgamesdev@gmail.com</strong>.
                </p>
            `
        },
        terms: {
            title: 'Terms of Use',
            html: `
                <p><strong>Last updated:</strong> December 28, 2026 &#8226; <strong>Owner:</strong> Tub Corporation (mapsbytub Translation Portal).</p>
                <h3>1. Acceptance and Nature of the Service:</h3>
                <p>
                    By accessing or using <strong>mapsbytub Translation Portal</strong> (managed by <strong>Tub Corporation</strong> and administered by <strong>MCM Tuber</strong> as a personal, non-profit project), you agree to these Terms of Use and the Privacy Policy. If you do not agree, do not use the platform.
                </p>

                <h3>2. Registration, Account, and Security:</h3>
                <ul>
                    <li>You must provide a valid email address and verify your account through the automatic email sent from <strong>Firebase</strong>.</li>
                    <li>Choose a strong, unique password; you are responsible for activity performed under your account and for not sharing your credentials or requesting them via email, chat, or private messages.</li>
                    <li>Accounts are limited to <strong>one active session at a time</strong>: signing in on another device will automatically log out the previous session.</li>
                    <li>Direct access to the database and repository is reserved exclusively for the full administrator (1 person).</li>
                </ul>

                <h3>3. Contributions and License:</h3>
                <ul>
                    <li>By submitting translation suggestions or votes, you grant <strong>Tub Corporation</strong> and <strong>mapsbytub</strong> a non-exclusive, royalty-free, worldwide, and transferable license to review, adapt, integrate, publish, and distribute those strings in Minecraft maps and related releases.</li>
                    <li>Keep variables, placeholders, and formatting tags intact (for example, <code>%%tokens%%</code>) to prevent in-game errors.</li>
                    <li>You warrant that your contributions do not infringe copyrights, trademarks, or third-party rights and do not include other people&rsquo;s personal data.</li>
                    <li>If you request to delete your account, personal data linked to it will be erased in accordance with the Privacy Policy, while translations already approved or integrated may be kept anonymized or without identifying links to preserve the project&rsquo;s history.</li>
                </ul>

                <h3>4. Acceptable Use and Moderation:</h3>
                <ul>
                    <li>Spam, harassment, threats, hate speech, unlawful content, malicious payloads, vote manipulation, impersonation, and unauthorized automated scraping are prohibited.</li>
                    <li>Administration and moderation may edit, reject, revert, or delete suggestions, as well as suspend or terminate accounts that violate these rules or compromise the security of the portal.</li>
                </ul>

                <h3>5. Availability, Changes, and Disclaimer:</h3>
                <p>
                    The service is provided &ldquo;as is&rdquo; and &ldquo;as available,&rdquo; without warranties of uninterrupted operation, error-free performance, or indefinite maintenance of strings or accounts.
                </p>
                <p>
                    We may update these Terms of Use by indicating the new update date on the portal; continued use after the change constitutes acceptance.
                </p>
                <p>
                    MCM Tuber (Minecraft Maps) / mapsbytub, Tub Corporation, and/or this platform are not affiliated with Microsoft or Mojang Studios. Minecraft is a registered trademark of Mojang and Xbox Game Studios.
                </p>

                <h3>6. Contact:</h3>
                <p>
                    For inquiries, abuse reports, or account issues, write an email to the following address: <strong>tubgamesdev@gmail.com</strong>.
                </p>
            `
        }
    };

    function ensureFooterLinks() {
        const footer = document.querySelector('footer.tub-footer');
        if (!footer || footer.querySelector('[data-legal-open]')) return;

        const row = document.createElement('div');
        row.className = 'footer-legal-row';
        row.innerHTML = `
            <nav class="footer-legal-links" aria-label="Legal information">
                <a href="#privacy-policy" class="footer-legal-link" data-legal-open="privacy">Privacy Policy</a>
                <span aria-hidden="true">·</span>
                <a href="#terms-of-use" class="footer-legal-link" data-legal-open="terms">Terms of Use</a>
            </nav>
        `;
        footer.appendChild(row);
    }

    function ensureModal() {
        let modal = document.getElementById('legal-modal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'legal-modal';
        modal.className = 'legal-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'legal-modal-title');
        modal.hidden = true;

        modal.innerHTML = `
            <div class="legal-modal-backdrop" data-legal-close></div>
            <div class="legal-modal-card tub-card">
                <div class="legal-modal-head">
                    <div>
                        <span class="brand-pill">Legal Notice</span>
                        <h2 id="legal-modal-title" style="font-size:1.3rem;margin-top:0.4rem;">Privacy Policy</h2>
                    </div>
                    <button type="button" class="btn btn-outline btn-sm" id="legal-close-btn" aria-label="Close legal notice">
                        Close
                    </button>
                </div>
                <div class="legal-tabs" role="tablist">
                    <button type="button" class="legal-tab active" role="tab" aria-selected="true" data-legal-tab="privacy">
                        Privacy Policy
                    </button>
                    <button type="button" class="legal-tab" role="tab" aria-selected="false" data-legal-tab="terms">
                        Terms of Use
                    </button>
                </div>
                <div class="legal-modal-body" id="legal-modal-body"></div>
            </div>
        `;
        document.body.appendChild(modal);
        return modal;
    }

    function init() {
        ensureFooterLinks();
        const footer = document.querySelector('footer.tub-footer');
        if (!footer) return;

        const modal = ensureModal();
        const titleEl = modal.querySelector('#legal-modal-title');
        const bodyEl = modal.querySelector('#legal-modal-body');
        const closeBtn = modal.querySelector('#legal-close-btn');
        const tabs = Array.from(modal.querySelectorAll('[data-legal-tab]'));
        let lastTrigger = null;

        function renderTab(docKey, syncHash) {
            const key = LEGAL_DOCS[docKey] ? docKey : 'privacy';
            const doc = LEGAL_DOCS[key];
            titleEl.textContent = doc.title;
            bodyEl.innerHTML = doc.html;

            tabs.forEach((tab) => {
                const active = tab.dataset.legalTab === key;
                tab.classList.toggle('active', active);
                tab.setAttribute('aria-selected', String(active));
            });

            if (syncHash) {
                const targetHash = key === 'terms' ? '#terms-of-use' : '#privacy-policy';
                if (location.hash !== targetHash) {
                    history.replaceState(null, '', targetHash);
                }
            }
        }

        function openModal(docKey, trigger) {
            lastTrigger = trigger || null;
            renderTab(docKey, true);
            modal.hidden = false;
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        }

        function closeModal() {
            if (modal.hidden) return;
            modal.hidden = true;
            document.body.style.overflow = '';
            if (location.hash === '#privacy-policy' || location.hash === '#terms-of-use') {
                history.replaceState(null, '', location.pathname + location.search);
            }
            if (lastTrigger && typeof lastTrigger.focus === 'function') {
                lastTrigger.focus();
            }
        }

        document.addEventListener('click', (event) => {
            const openLink = event.target.closest('[data-legal-open]');
            if (openLink) {
                event.preventDefault();
                openModal(openLink.dataset.legalOpen, openLink);
                return;
            }
            if (event.target.matches('[data-legal-close]') || event.target === closeBtn) {
                closeModal();
            }
        });

        tabs.forEach((tab) => {
            tab.addEventListener('click', () => renderTab(tab.dataset.legalTab, true));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !modal.hidden) {
                closeModal();
            }
        });

        window.addEventListener('hashchange', () => {
            if (location.hash === '#terms-of-use') openModal('terms', null);
            if (location.hash === '#privacy-policy') openModal('privacy', null);
        });

        if (location.hash === '#terms-of-use') openModal('terms', null);
        if (location.hash === '#privacy-policy') openModal('privacy', null);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();