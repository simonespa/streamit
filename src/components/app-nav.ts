// @ts-ignore
import styles from '../style.css?inline';

export class AppNav extends HTMLElement {
    private _shadowRoot: ShadowRoot;

    constructor() {
        super();
        this._shadowRoot = this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
        this.updateActiveLink();
        window.addEventListener('popstate', () => this.updateActiveLink());
        // Listen to clicks to update active state immediately (router handles actual nav)
        this.addEventListener('click', () => setTimeout(() => this.updateActiveLink(), 50));
    }

    updateActiveLink() {
        if (!this._shadowRoot) return;
        const path = window.location.pathname;
        const links = this._shadowRoot.querySelectorAll('a');
        links.forEach(link => {
            if (link.getAttribute('href') === path) {
                link.classList.add('text-white', 'bg-gray-700');
                link.classList.remove('text-gray-300', 'hover:bg-gray-700', 'hover:text-white');
            } else {
                link.classList.remove('text-white', 'bg-gray-700');
                link.classList.add('text-gray-300', 'hover:bg-gray-700', 'hover:text-white');
            }
        });
    }

    render() {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(styles);
        this._shadowRoot.adoptedStyleSheets = [sheet];

        this._shadowRoot.innerHTML = `
            <nav class="bg-gray-800">
                <div class="mx-auto w-full px-4 sm:px-6 lg:px-8">
                    <div class="flex h-16 items-center justify-between">
                        <div class="flex items-center">
                            <div class="flex-shrink-0">
                                <span class="text-xl font-bold text-indigo-500">StreamIt</span>
                            </div>
                            <div class="hidden md:block">
                                <div class="ml-10 flex items-baseline space-x-4">
                                    <a href="/" class="rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 hover:text-white">Home</a>
                                    <a href="/stations.html" class="rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 hover:text-white">Stations</a>
                                    <a href="/about.html" class="rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 hover:text-white">About</a>
                                </div>
                            </div>
                        </div>
                        <div class="-mr-2 flex md:hidden">
                            <!-- Mobile menu button -->
                            <button type="button" class="inline-flex items-center justify-center rounded-md bg-gray-800 p-2 text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800" aria-controls="mobile-menu" aria-expanded="false" id="mobile-menu-btn">
                                <span class="sr-only">Open main menu</span>
                                <!-- Menu open: "hidden", Menu closed: "block" -->
                                <svg class="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" id="menu-icon-open">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                                </svg>
                                <!-- Menu open: "block", Menu closed: "hidden" -->
                                <svg class="hidden h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" id="menu-icon-close">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Mobile menu, show/hide based on menu state. -->
                <div class="hidden md:hidden" id="mobile-menu">
                    <div class="space-y-1 px-2 pb-3 pt-2 sm:px-3">
                        <a href="/" class="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white">Home</a>
                        <a href="/stations.html" class="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white">Stations</a>
                        <a href="/about.html" class="block rounded-md px-3 py-2 text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white">About</a>
                    </div>
                </div>
            </nav>
        `;

        // Logic for toggling menu
        const btn = this._shadowRoot.querySelector('#mobile-menu-btn');
        const menu = this._shadowRoot.querySelector('#mobile-menu');
        const iconOpen = this._shadowRoot.querySelector('#menu-icon-open');
        const iconClose = this._shadowRoot.querySelector('#menu-icon-close');

        btn?.addEventListener('click', () => {
            const isExpanded = btn.getAttribute('aria-expanded') === 'true';
            btn.setAttribute('aria-expanded', String(!isExpanded));

            if (isExpanded) {
                menu?.classList.add('hidden');
                iconOpen?.classList.remove('hidden');
                iconOpen?.classList.add('block');
                iconClose?.classList.add('hidden');
                iconClose?.classList.remove('block');
            } else {
                menu?.classList.remove('hidden');
                iconOpen?.classList.add('hidden');
                iconOpen?.classList.remove('block');
                iconClose?.classList.remove('hidden');
                iconClose?.classList.add('block');
            }
        });
    }
}

customElements.define('app-nav', AppNav);
