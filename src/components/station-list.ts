import { streamState } from '../lib/state.js';
// @ts-ignore
import styles from '../style.css?inline';

const BASE_URL_TEMPLATE = "https://a.files.bbci.co.uk/ms6/live/3441A116-B12E-4D2F-ACA8-C1984642FA4B/audio/simulcast/dash/uk/pc_hd_abr_v2/aks/<RADIO_ID>.mpd";

const STATIONS_DATA = [
    { id: 'bbc_radio_one', name: 'BBC Radio 1' },
    { id: 'bbc_radio_one_anthems', name: 'BBC Radio 1 Anthems' },
    { id: 'bbc_radio_one_dance', name: 'BBC Radio 1 Dance' },
    { id: 'bbc_1xtra', name: 'BBC Radio 1Xtra' },
    { id: 'bbc_radio_two', name: 'BBC Radio 2' },
    { id: 'bbc_radio_three', name: 'BBC Radio 3' },
    { id: 'bbc_radio_three_unwind', name: 'BBC Radio 3 Unwind' },
    { id: 'bbc_radio_fourfm', name: 'BBC Radio 4' },
    { id: 'bbc_radio_four_extra', name: 'BBC Radio 4 Extra' },
    { id: 'bbc_radio_five_live', name: 'BBC Radio 5 Live' },
    { id: 'bbc_radio_five_live_sports_extra', name: 'BBC Radio 5 Sports Extra' },
    { id: 'bbc_6music', name: 'BBC Radio 6 Music' },
    { id: 'bbc_asian_network', name: 'BBC Asian Network' },
    { id: 'bbc_world_service', name: 'BBC World Service' },
    { id: 'bbc_sounds_news', name: 'BBC Live News' },
    { id: 'bbc_radio_scotland_fm', name: 'BBC Radio Scotland' }
];

export class StationList extends HTMLElement {
    private _shadowRoot: ShadowRoot;

    constructor() {
        super();
        this._shadowRoot = this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
    }

    render() {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(styles);
        this._shadowRoot.adoptedStyleSheets = [sheet];

        const getIconId = (id: string) => {
            if (id === 'bbc_radio_fourfm') return 'bbc_radio_four';
            if (id === 'bbc_radio_scotland_fm') return 'bbc_radio_scotland';
            return id;
        };

        this._shadowRoot.innerHTML = `
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                ${STATIONS_DATA.map(station => `
                    <div class="relative flex items-center space-x-3 rounded-lg border border-gray-600 bg-gray-700 px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-gray-500">
                        <div class="flex-shrink-0">
                            <img class="h-10 w-10 rounded-full bg-gray-600 object-cover" src="https://sounds.files.bbci.co.uk/3.9.4/networks/${getIconId(station.id)}/colour_default.svg" alt="${station.name}">
                        </div>
                        <div class="min-w-0 flex-1">
                            <a href="#" class="focus:outline-none station-link" data-id="${station.id}">
                                <span class="absolute inset-0" aria-hidden="true"></span>
                                <p class="text-sm font-medium text-white">${station.name}</p>
                                <p class="truncate text-sm text-gray-400">Live Stream</p>
                            </a>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        this._shadowRoot.querySelectorAll('.station-link').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                const card = (e.target as HTMLElement).closest('.relative');
                const link = card?.querySelector('.station-link');
                const id = link?.getAttribute('data-id');
                const stationData = STATIONS_DATA.find(s => s.id === id);

                if (stationData) {
                    const url = BASE_URL_TEMPLATE.replace('<RADIO_ID>', stationData.id);
                    streamState.play({
                        id: stationData.id,
                        name: stationData.name,
                        url: url
                    });
                }
            });
        });
    }
}

customElements.define('station-list', StationList);
