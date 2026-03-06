export class Router {
    private contentSelector: string;

    constructor(contentSelector: string) {
        this.contentSelector = contentSelector;
        this.init();
    }

    private init() {
        window.addEventListener('click', (e) => {
            const link = (e.target as HTMLElement).closest('a');
            if (link && link.href && link.host === window.location.host) {
                // Ignore if target _blank or download
                if (link.target === '_blank' || link.hasAttribute('download')) return;

                e.preventDefault();
                this.navigate(link.href);
            }
        });

        window.addEventListener('popstate', () => {
            this.loadPage(window.location.href);
        });
    }

    async navigate(url: string) {
        window.history.pushState({}, '', url);
        await this.loadPage(url);
    }

    private async loadPage(url: string) {
        try {
            const response = await fetch(url);
            const text = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(text, 'text/html');

            const newContent = doc.querySelector(this.contentSelector);
            const currentContent = document.querySelector(this.contentSelector);

            if (newContent && currentContent) {
                currentContent.innerHTML = newContent.innerHTML;
                document.title = doc.title;

                // Re-execute scripts in the new content if any (simple approach)
                // For this app, main logic is in persistent components, so page scripts might be minimal.
                // If pages have specific inline scripts, we might need to eval them, but avoiding that for now.

                window.scrollTo(0, 0);
            }
        } catch (error) {
            console.error('Navigation failed', error);
        }
    }
}

export const router = new Router('#app-content');
