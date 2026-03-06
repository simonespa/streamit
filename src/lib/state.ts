export type Station = {
    name: string;
    url: string;
    id: string;
};

export type StreamState = {
    isPlaying: boolean;
    currentStation: Station | null;
    isAudioSource: boolean;
};

type StateListener = (state: StreamState) => void;

class StateManager {
    private state: StreamState = {
        isPlaying: false,
        currentStation: null,
        isAudioSource: false,
    };
    private channel: BroadcastChannel;
    private listeners: Set<StateListener> = new Set();

    constructor() {
        this.channel = new BroadcastChannel('streamit_radio');
        this.channel.onmessage = (event) => this.handleMessage(event);

        // Ask for current state from other tabs when we load
        this.channel.postMessage({ type: 'REQUEST_STATE' });
    }

    private handleMessage(event: MessageEvent) {
        const { type, payload } = event.data;

        switch (type) {
            case 'PLAY':
                // Another tab started playing, so we are NOT the source
                this.updateState({
                    isPlaying: true,
                    currentStation: payload,
                    isAudioSource: false
                });
                break;
            case 'PAUSE':
                this.updateState({ isPlaying: false });
                break;
            case 'REQUEST_STATE':
                if (this.state.isPlaying && this.state.isAudioSource) {
                    this.channel.postMessage({
                        type: 'STATE_UPDATE',
                        payload: {
                            isPlaying: this.state.isPlaying,
                            currentStation: this.state.currentStation
                        }
                    });
                }
                break;
            case 'STATE_UPDATE':
                // Sync with the leader
                this.updateState({
                    isPlaying: payload.isPlaying,
                    currentStation: payload.currentStation,
                    isAudioSource: false // We just loaded, we definitely aren't the source if syncing
                });
                break;
        }
    }

    private updateState(partialState: Partial<StreamState>) {
        this.state = { ...this.state, ...partialState };
        this.notifyListeners();
    }

    subscribe(listener: StateListener) {
        this.listeners.add(listener);
        listener(this.state); // Immediate callback
        return () => this.listeners.delete(listener);
    }

    private notifyListeners() {
        this.listeners.forEach(l => l(this.state));
    }

    play(station: Station) {
        // We are initiating play, so we become the source
        this.updateState({
            isPlaying: true,
            currentStation: station,
            isAudioSource: true
        });
        this.channel.postMessage({ type: 'PLAY', payload: station });
    }

    pause() {
        this.updateState({ isPlaying: false });
        this.channel.postMessage({ type: 'PAUSE' });
    }

    getState() {
        return this.state;
    }
}

export const streamState = new StateManager();
