/**
 * AUDIO SYSTEM - Sound effects and music management
 */

import { AUDIO_CHANNELS } from './constants.js';

export class AudioSystem {
    constructor() {
        this.audioContext = null;
        this.sounds = new Map();
        this.channels = new Map();
        this.isInitialized = false;
        this.masterVolume = 1.0;
        
        // Initialize channels
        Object.values(AUDIO_CHANNELS).forEach(channel => {
            this.channels.set(channel, {
                volume: 1.0,
                muted: false,
                sounds: []
            });
        });
    }
    
    /**
     * INITIALIZE AUDIO SYSTEM
     */
    async init() {
        try {
            // Create audio context
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Resume context if suspended (required by some browsers)
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            this.isInitialized = true;
            console.log('✅ Audio system initialized');
        } catch (error) {
            console.warn('⚠️ Audio system initialization failed:', error);
        }
    }
    
    /**
     * LOAD SOUND
     */
    async loadSound(id, url, channel = AUDIO_CHANNELS.SFX) {
        if (!this.isInitialized) {
            console.warn('Audio system not initialized');
            return false;
        }
        
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
            
            this.sounds.set(id, {
                buffer: audioBuffer,
                channel: channel,
                volume: 1.0
            });
            
            console.log(`🎵 Sound loaded: ${id}`);
            return true;
        } catch (error) {
            console.error(`Failed to load sound ${id}:`, error);
            return false;
        }
    }
    
    /**
     * PLAY SOUND
     */
    playSound(id, options = {}) {
        if (!this.isInitialized) return null;
        
        const sound = this.sounds.get(id);
        if (!sound) {
            console.warn(`Sound not found: ${id}`);
            return null;
        }
        
        const channel = this.channels.get(sound.channel);
        if (!channel || channel.muted) return null;
        
        try {
            // Create source node
            const source = this.audioContext.createBufferSource();
            source.buffer = sound.buffer;
            
            // Create gain node for volume control
            const gainNode = this.audioContext.createGain();
            
            // Calculate final volume
            const volume = (options.volume || 1.0) * sound.volume * channel.volume * this.masterVolume;
            gainNode.gain.value = Math.max(0, Math.min(1, volume));
            
            // Set playback rate (pitch)
            if (options.rate) {
                source.playbackRate.value = options.rate;
            }
            
            // Set loop
            if (options.loop) {
                source.loop = true;
            }
            
            // Connect nodes
            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Start playback
            const startTime = options.delay ? this.audioContext.currentTime + options.delay : 0;
            source.start(startTime);
            
            // Track active sound
            const activeSound = {
                id,
                source,
                gainNode,
                startTime: this.audioContext.currentTime,
                channel: sound.channel
            };
            
            channel.sounds.push(activeSound);
            
            // Clean up when finished
            source.onended = () => {
                const index = channel.sounds.indexOf(activeSound);
                if (index > -1) {
                    channel.sounds.splice(index, 1);
                }
            };
            
            return activeSound;
        } catch (error) {
            console.error(`Failed to play sound ${id}:`, error);
            return null;
        }
    }
    
    /**
     * STOP SOUND
     */
    stopSound(id) {
        for (const [channelName, channel] of this.channels) {
            const soundsToStop = channel.sounds.filter(s => s.id === id);
            soundsToStop.forEach(sound => {
                try {
                    sound.source.stop();
                } catch (error) {
                    // Sound might already be stopped
                }
            });
        }
    }
    
    /**
     * STOP ALL SOUNDS IN CHANNEL
     */
    stopChannel(channelName) {
        const channel = this.channels.get(channelName);
        if (!channel) return;
        
        channel.sounds.forEach(sound => {
            try {
                sound.source.stop();
            } catch (error) {
                // Sound might already be stopped
            }
        });
        
        channel.sounds = [];
    }
    
    /**
     * STOP ALL SOUNDS
     */
    stopAll() {
        for (const [channelName, channel] of this.channels) {
            this.stopChannel(channelName);
        }
    }
    
    /**
     * VOLUME CONTROLS
     */
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }
    
    setChannelVolume(channelName, volume) {
        const channel = this.channels.get(channelName);
        if (channel) {
            channel.volume = Math.max(0, Math.min(1, volume));
        }
    }
    
    muteChannel(channelName, muted = true) {
        const channel = this.channels.get(channelName);
        if (channel) {
            channel.muted = muted;
        }
    }
    
    /**
     * UTILITY METHODS
     */
    isPlaying(id) {
        for (const [channelName, channel] of this.channels) {
            if (channel.sounds.some(s => s.id === id)) {
                return true;
            }
        }
        return false;
    }
    
    getActivesoundCount() {
        let count = 0;
        for (const [channelName, channel] of this.channels) {
            count += channel.sounds.length;
        }
        return count;
    }
    
    /**
     * CLEANUP
     */
    destroy() {
        this.stopAll();
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        this.sounds.clear();
        this.channels.clear();
        this.isInitialized = false;
        
        console.log('🧹 Audio system destroyed');
    }
}