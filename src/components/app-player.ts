import { MediaPlayer } from 'dashjs';
import { streamState, type StreamState } from '../lib/state.js';
// @ts-ignore
import styles from '../style.css?inline';

export class AppPlayer extends HTMLElement {
    private player: any = null; // Dash.js player instance
    private audioEl: HTMLAudioElement | null = null;
    private unsubscribe: (() => void) | null = null;
    private _shadowRoot: ShadowRoot;

    constructor() {
        super();
        this._shadowRoot = this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
        this.audioEl = this._shadowRoot.querySelector('audio');
        this.unsubscribe = streamState.subscribe(this.onStateChange.bind(this));
    }

    disconnectedCallback() {
        if (this.unsubscribe) this.unsubscribe();
        if (this.player) {
            this.player.destroy();
        }
    }

    onStateChange(state: StreamState) {
        this.updateUI(state);
        this.handlePlayback(state);
    }

    updateUI(state: StreamState) {
        const infoEl = this._shadowRoot.querySelector('#player-info');
        const statusEl = this._shadowRoot.querySelector('#player-status');
        const playbackBtn = this._shadowRoot.querySelector('#playback-btn') as HTMLButtonElement;
        const iconContainer = this._shadowRoot.querySelector('#player-icon');

        if (state.currentStation) {
            if (infoEl) infoEl.textContent = state.currentStation.name;
            if (iconContainer) {
                const getIconId = (id: string) => {
                    if (id === 'bbc_radio_fourfm') return 'bbc_radio_four';
                    if (id === 'bbc_radio_scotland_fm') return 'bbc_radio_scotland';
                    return id;
                };
                const iconId = getIconId(state.currentStation.id);
                iconContainer.innerHTML = `<img class="h-full w-full object-cover" src="https://sounds.files.bbci.co.uk/3.9.4/networks/${iconId}/colour_default.svg" alt="${state.currentStation.name}">`;
            }
        } else {
            if (infoEl) infoEl.textContent = 'Select a station';
            if (iconContainer) {
                iconContainer.innerHTML = `<img class="h-full w-full object-cover" src="/assets/images/generic_radio.png" alt="Generic Radio">`;
            }
        }

        if (state.isPlaying) {
            if (playbackBtn) playbackBtn.textContent = 'Pause';
            if (statusEl) statusEl.textContent = 'Playing';
        } else {
            if (playbackBtn) playbackBtn.textContent = 'Play';
            if (statusEl) statusEl.textContent = 'Paused';
        }
    }

    handlePlayback(state: StreamState) {
        // If we are the audio source, we must ensure playback happens
        if (state.isPlaying && state.isAudioSource) {
            if (!this.player) {
                this.initializeDash(state.currentStation?.url);
            } else if (this.player.getSource() !== state.currentStation?.url) {
                // Change station
                this.player.attachSource(state.currentStation?.url);
            } else {
                // Same Station, play if paused
                if (this.audioEl && this.audioEl.paused) {
                    this.audioEl.play().catch(e => console.error("Play failed", e));
                }
            }
        } else {
            // We are NOT the source (either paused or another tab is playing)
            // Stop our local audio
            if (this.player) {
                this.player.destroy();
                this.player = null;
            }
            if (this.audioEl) {
                this.audioEl.pause();
                this.audioEl.src = "";
            }
        }
    }

    initializeDash(url?: string) {
        if (!url || !this.audioEl) return;

        this.player = MediaPlayer().create();
        this.player.initialize(this.audioEl, url, true);
    }

    render() {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(styles);
        this._shadowRoot.adoptedStyleSheets = [sheet];

        this._shadowRoot.innerHTML = `
            <div class="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-700 text-white p-4 shadow-lg z-50">
                <div class="max-w-7xl mx-auto flex items-center justify-between">
                    <div class="flex items-center space-x-4">
                        <div id="player-icon" class="h-10 w-10 bg-indigo-600 rounded-full flex items-center justify-center overflow-hidden">
                            <img class="h-full w-full object-cover" src="/assets/images/generic_radio.png" alt="Generic Radio">
                        </div>
                        <div>
                            <p id="player-info" class="font-bold">Select a station</p>
                            <p id="player-status" class="text-xs text-gray-400">Ready</p>
                        </div>
                    </div>
                    
                    <div class="hidden md:flex items-center space-x-4">
                        <!-- Controls -->
                        <button id="playback-btn" class="px-4 py-2 bg-indigo-500 rounded hover:bg-indigo-600 transition">
                            Play
                        </button>
                    </div>

                    <audio id="audio-element"></audio>
                </div>
            </div>
        `;

        this._shadowRoot.querySelector('#playback-btn')?.addEventListener('click', () => {
            const state = streamState.getState();
            if (state.isPlaying) {
                streamState.pause();
            } else if (state.currentStation) {
                streamState.play(state.currentStation);
            }
        });
    }
}

customElements.define('app-player', AppPlayer);
