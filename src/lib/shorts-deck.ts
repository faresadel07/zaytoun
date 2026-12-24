/**
 * Three YouTube players that take turns: the clip on screen, the one before it
 * and the one after, which is already loaded. The frames are never rebuilt, so
 * a swipe starts at once, and a phone that allowed sound once keeps allowing it.
 */
interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  mute(): void;
  unMute(): void;
  setVolume(v: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  getVideoUrl(): string;
  setPlaybackRate(rate: number): void;
  /** Not in YouTube's documentation, so it may be missing. */
  unloadModule?(name: string): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  loadVideoById(videoId: string): void;
  destroy(): void;
}
interface YTEvent { target: YTPlayer; data: number }
interface YTNamespace {
  Player: new (el: HTMLElement, options: {
    videoId: string;
    width: string;
    height: string;
    playerVars: Record<string, string | number>;
    events: { onReady: (e: YTEvent) => void; onStateChange: (e: YTEvent) => void; onError: (e: YTEvent) => void };
  }) => YTPlayer;
}
declare global {
  interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }
}
const ENDED = 0, PLAYING = 1, PAUSED = 2, BUFFERING = 3;

let api: Promise<YTNamespace> | null = null;
function loadApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return (api ??= new Promise<YTNamespace>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => { if (window.YT) resolve(window.YT); };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => { api = null; script.remove(); reject(new Error('YouTube did not load')); };
    document.head.append(script);
  }));
}

interface Slot { host: HTMLElement; player: YTPlayer | null; ready: boolean; id: string }

export interface DeckEvents {
  /** The clip with this id moves on screen: its picture can go. */
  playing: (id: string) => void;
  paused: (paused: boolean) => void;
  /** The browser refuses sound until the screen is touched. */
  blocked: (blocked: boolean) => void;
  /** The clip was removed, or its maker does not allow it here. */
  gone: (id: string) => void;
  /** Nothing plays after a long wait. */
  stuck: (stuck: boolean) => void;
}

export class ShortsDeck {
  private slots: Slot[];
  private on: DeckEvents;
  private current = -1;
  private sound: boolean;
  private blocked = false;
  private held = false;
  private bad = new Set<string>();
  private timers: number[] = [];
  private dead = false;

  constructor(hosts: HTMLElement[], sound: boolean, on: DeckEvents) {
    this.slots = hosts.map((host) => ({ host, player: null, ready: false, id: '' }));
    this.sound = sound;
    this.on = on;
  }

  private get active(): Slot | undefined { return this.slots[this.current]; }

  /** `ids[n]` belongs in player n; '' leaves it empty. `current` is the player on screen. */
  show(ids: string[], current: number) {
    const before = this.active;
    this.current = current;
    this.held = false;
    this.on.paused(false);
    this.on.stuck(false);
    if (before && before !== this.active && before.ready) { before.player?.setPlaybackRate(1); before.player?.pauseVideo(); }
    const now = this.slots[current];
    this.fill(now, ids[current]);
    // The neighbours wait until the clip on screen plays, so they do not slow it down.
    this.waiting = ids;
    if (this.bad.has(now.id)) { this.on.gone(now.id); return; }
    if (now.ready) this.start(now);
    this.watch(now);
  }
  private waiting: string[] = [];

  private fill(slot: Slot, id: string) {
    if (!id || slot.id === id) return;
    slot.id = id;
    if (slot.player) {
      if (slot.ready) { slot.player.mute(); slot.player.loadVideoById(id); }
      return;
    }
    if (slot.host.childElementCount) return;
    const place = document.createElement('div');
    slot.host.append(place);
    loadApi().then((YT) => {
      if (this.dead) return;
      const made = slot.id;
      slot.player = new YT.Player(place, {
        videoId: made,
        width: '100%',
        height: '100%',
        // Always starts silent: that is never refused. Sound comes with the first frame.
        playerVars: { autoplay: 1, mute: 1, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3, fs: 0, disablekb: 1, cc_load_policy: 0, origin: window.location.origin },
        events: {
          onReady: (e) => {
            if (this.dead) return;
            slot.ready = true;
            const frame = slot.host.querySelector('iframe');
            if (frame) { frame.tabIndex = -1; frame.setAttribute('aria-hidden', 'true'); }
            if (slot.id !== made) { e.target.mute(); e.target.loadVideoById(slot.id); }
            if (slot === this.active) this.start(slot);
          },
          onStateChange: (e) => this.changed(slot, e.data),
          onError: () => {
            this.bad.add(slot.id);
            if (slot === this.active) this.on.gone(slot.id);
          },
        },
      });
    }, () => { slot.host.replaceChildren(); slot.id = ''; if (slot === this.active) this.on.stuck(true); });
  }

  private start(slot: Slot) {
    const p = slot.player;
    if (!p) return;
    if (p.getPlayerState() === PLAYING) { this.changed(slot, PLAYING); return; }
    if (p.getCurrentTime() > 0.6) p.seekTo(0, true);
    p.playVideo();
  }

  private changed(slot: Slot, state: number) {
    const p = slot.player;
    if (this.dead || !p || !slot.ready) return;
    // News about the clip this player had before.
    if (!p.getVideoUrl().includes(slot.id)) return;
    if (slot !== this.active) {
      // Loaded far enough to start at once later.
      if (state === PLAYING) { p.mute(); p.pauseVideo(); }
      return;
    }
    if (state === PLAYING) {
      if (this.held) { p.pauseVideo(); return; }
      if (this.sound && !this.blocked) { p.unMute(); p.setVolume(100); p.unloadModule?.('captions'); } else p.mute();
      this.on.stuck(false);
      this.on.paused(false);
      this.on.playing(slot.id);
      this.slots.forEach((s, i) => { if (s !== slot) this.fill(s, this.waiting[i] ?? ''); });
    } else if (state === ENDED) {
      p.seekTo(0, true);
      p.playVideo();
    } else if (state === PAUSED && !this.held && !document.hidden) {
      // Nobody asked for this pause: the browser refused the sound.
      if (this.sound && !this.blocked) this.silence(p);
    }
  }

  private silence(p: YTPlayer) {
    this.blocked = true;
    this.on.blocked(true);
    p.mute();
    p.playVideo();
  }

  private watch(slot: Slot) {
    for (const t of this.timers) window.clearTimeout(t);
    const running = () => slot.ready && [PLAYING, BUFFERING].includes(slot.player?.getPlayerState() ?? -1);
    const check = (after: number, then: () => void) => window.setTimeout(() => {
      if (!this.dead && slot === this.active && !this.held && !document.hidden && !running()) then();
    }, after);
    this.timers = [
      check(2500, () => { if (slot.ready && slot.player) { slot.player.mute(); slot.player.playVideo(); } }),
      check(14000, () => this.on.stuck(true)),
    ];
  }

  /** Call from inside a touch or a click, or the browser will refuse it. */
  setSound(on: boolean) {
    this.sound = on;
    this.blocked = false;
    this.on.blocked(false);
    for (const s of this.slots) {
      if (!s.ready || !s.player) continue;
      // Every player is touched here: a phone gives its permission to each one apart.
      if (on) { s.player.unMute(); s.player.setVolume(100); } else s.player.mute();
    }
  }

  pause(on: boolean) {
    this.held = on;
    this.on.paused(on);
    const p = this.active;
    if (!p?.ready) return;
    if (on) p.player?.pauseVideo(); else p.player?.playVideo();
  }

  /** The page was hidden or shown again. */
  sleep(on: boolean) {
    const s = this.active;
    if (!s?.ready || this.held) return;
    if (on) s.player?.pauseVideo(); else s.player?.playVideo();
  }

  speed(rate: number) { if (this.active?.ready) this.active.player?.setPlaybackRate(rate); }

  /** Seconds, or null before the clip is known. */
  time(): { at: number; of: number } | null {
    const s = this.active;
    if (!s?.ready || !s.player) return null;
    const of = s.player.getDuration();
    return of > 0 ? { at: s.player.getCurrentTime(), of } : null;
  }
  seek(seconds: number, done: boolean) { if (this.active?.ready) this.active.player?.seekTo(Math.max(0, seconds), done); }

  destroy() {
    this.dead = true;
    for (const t of this.timers) window.clearTimeout(t);
    for (const s of this.slots) { s.player?.destroy(); s.host.replaceChildren(); }
  }
}
