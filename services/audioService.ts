
class AudioService {
  private sounds: Record<string, HTMLAudioElement> = {};
  private isMuted: boolean = false;
  private initialized: boolean = false;

  constructor() {
    this.sounds = {
      night: new Audio('https://actions.google.com/sounds/v1/ambiences/ambient_hum_base.ogg'),
      kill: new Audio('https://actions.google.com/sounds/v1/horror/horror_stinger.ogg'),
      save: new Audio('https://actions.google.com/sounds/v1/scifi/shimmering_object.ogg'),
      suspect: new Audio('https://actions.google.com/sounds/v1/human_voices/footsteps_on_cement.ogg'),
    };

    // Pre-configure sounds
    Object.values(this.sounds).forEach(audio => {
      audio.preload = 'auto';
      audio.load();
    });

    this.sounds.night.loop = false;
  }

  /**
   * Unlocks audio on mobile/desktop by playing a silent sound on first interaction.
   */
  public initialize() {
    if (this.initialized) return;
    Object.values(this.sounds).forEach(audio => {
      audio.play().then(() => {
        audio.pause();
        audio.currentTime = 0;
      }).catch(() => {
        // Expected fail if no user gesture yet
      });
    });
    this.initialized = true;
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    Object.values(this.sounds).forEach(audio => {
      audio.muted = this.isMuted;
    });
    return this.isMuted;
  }

  public play(key: 'night' | 'kill' | 'save' | 'suspect') {
    if (this.isMuted) return;
    const audio = this.sounds[key];
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(e => console.debug('Audio playback blocked:', e));
    }
  }

  public getMuteState() {
    return this.isMuted;
  }
}

export const audioService = new AudioService();
