import * as Tone from 'tone';

/**
 * プロシージャルBGMシステム
 * Tone.jsを使用してリアルタイムで音楽を生成
 */
export class ProceduralBGM {
  private static instance: ProceduralBGM;
  private isInitialized: boolean = false;
  private synth: Tone.PolySynth | null = null;
  private bassSynth: Tone.MonoSynth | null = null;
  private drumSynth: Tone.MembraneSynth | null = null;
  private hihatSynth: Tone.MetalSynth | null = null;
  
  // エフェクト
  private reverb: Tone.Reverb | null = null;
  private delay: Tone.FeedbackDelay | null = null;
  private filter: Tone.AutoFilter | null = null;
  private compressor: Tone.Compressor | null = null;
  
  // 音楽パラメータ
  private tempo: number = 120;
  private key: string = 'C';
  private mode: 'major' | 'minor' = 'minor';
  private intensity: number = 0.5;
  
  // スケール定義
  private scales = {
    'C': {
      major: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
      minor: ['C4', 'D4', 'Eb4', 'F4', 'G4', 'Ab4', 'Bb4', 'C5']
    },
    'D': {
      major: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'],
      minor: ['D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5']
    },
    'G': {
      major: ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4'],
      minor: ['G3', 'A3', 'Bb3', 'C4', 'D4', 'Eb4', 'F4', 'G4']
    }
  };
  
  // コード進行パターン（今後の拡張用）
  // private _chordProgressions = {
  //   title: ['I', 'V', 'vi', 'IV'],  // ポップな進行
  //   game: ['i', 'VI', 'III', 'VII'],  // ゲーム向けの緊張感ある進行
  //   shop: ['I', 'iii', 'IV', 'I'],    // 落ち着いた進行
  //   boss: ['i', 'i', 'iv', 'V']       // ボス戦用の緊迫した進行
  // };
  
  private constructor() {}
  
  public static getInstance(): ProceduralBGM {
    if (!ProceduralBGM.instance) {
      ProceduralBGM.instance = new ProceduralBGM();
    }
    return ProceduralBGM.instance;
  }
  
  /**
   * システムを初期化
   */
  public async init(): Promise<void> {
    if (this.isInitialized) return;
    
    // Tone.jsを開始
    await Tone.start();
    
    // シンセサイザーを作成
    this.createSynths();
    
    // エフェクトチェーンを作成
    this.createEffects();
    
    // テンポ設定
    Tone.Transport.bpm.value = this.tempo;
    
    this.isInitialized = true;
  }
  
  /**
   * シンセサイザーを作成
   */
  private createSynths(): void {
    // メロディー用ポリフォニックシンセ
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'triangle'
      },
      envelope: {
        attack: 0.02,
        decay: 0.1,
        sustain: 0.3,
        release: 1
      }
    });
    
    // ベース用モノフォニックシンセ
    this.bassSynth = new Tone.MonoSynth({
      oscillator: {
        type: 'sawtooth'
      },
      envelope: {
        attack: 0.01,
        decay: 0.1,
        sustain: 0.4,
        release: 0.2
      },
      filterEnvelope: {
        attack: 0.01,
        decay: 0.1,
        sustain: 0.5,
        release: 0.2,
        baseFrequency: 200,
        octaves: 2.6
      }
    });
    
    // ドラム用シンセ
    this.drumSynth = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 10,
      oscillator: {
        type: 'sine'
      },
      envelope: {
        attack: 0.001,
        decay: 0.4,
        sustain: 0.01,
        release: 1.4,
        attackCurve: 'exponential'
      }
    });
    
    // ハイハット用シンセ
    this.hihatSynth = new Tone.MetalSynth({
      envelope: {
        attack: 0.001,
        decay: 0.1,
        release: 0.01
      },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 4000,
      octaves: 1.5
    });
  }
  
  /**
   * エフェクトチェーンを作成
   */
  private createEffects(): void {
    // リバーブ
    this.reverb = new Tone.Reverb({
      decay: 2,
      wet: 0.3
    });
    
    // ディレイ
    this.delay = new Tone.FeedbackDelay({
      delayTime: '8n',
      feedback: 0.3,
      wet: 0.2
    });
    
    // オートフィルター（揺らぎ効果）
    this.filter = new Tone.AutoFilter({
      frequency: 4,
      type: 'sine',
      depth: 0.5,
      baseFrequency: 200,
      octaves: 2.6,
      filter: {
        type: 'lowpass',
        rolloff: -12,
        Q: 1
      }
    }).start();
    
    // コンプレッサー
    this.compressor = new Tone.Compressor({
      threshold: -20,
      ratio: 8,
      attack: 0.003,
      release: 0.1
    });
    
    // エフェクトチェーンを接続
    if (this.synth && this.bassSynth && this.drumSynth && this.hihatSynth) {
      this.synth.chain(this.delay, this.reverb, this.compressor, Tone.Destination);
      this.bassSynth.chain(this.filter, this.compressor, Tone.Destination);
      this.drumSynth.connect(this.compressor);
      this.compressor.toDestination();
      this.hihatSynth.connect(this.compressor);
    }
  }
  
  /**
   * タイトルBGMを生成・再生
   */
  public async playTitleBGM(): Promise<void> {
    await this.init();
    this.stop();
    
    this.tempo = 100;
    this.key = 'C';
    this.mode = 'major';
    this.intensity = 0.4;
    
    Tone.Transport.bpm.value = this.tempo;
    
    // メロディーパターンを生成
    this.generateMelodyPattern('title');
    
    // ベースラインを生成
    this.generateBassLine('title');
    
    // ドラムパターンを生成
    this.generateDrumPattern('simple');
    
    Tone.Transport.start();
  }
  
  /**
   * ゲームBGMを生成・再生
   */
  public async playGameBGM(): Promise<void> {
    await this.init();
    this.stop();
    
    this.tempo = 130;
    this.key = 'D';
    this.mode = 'minor';
    this.intensity = 0.6;
    
    Tone.Transport.bpm.value = this.tempo;
    
    // メロディーパターンを生成
    this.generateMelodyPattern('game');
    
    // ベースラインを生成
    this.generateBassLine('game');
    
    // ドラムパターンを生成
    this.generateDrumPattern('active');
    
    Tone.Transport.start();
  }
  
  /**
   * ショップBGMを生成・再生
   */
  public async playShopBGM(): Promise<void> {
    await this.init();
    this.stop();
    
    this.tempo = 90;
    this.key = 'G';
    this.mode = 'major';
    this.intensity = 0.3;
    
    Tone.Transport.bpm.value = this.tempo;
    
    // メロディーパターンを生成
    this.generateMelodyPattern('shop');
    
    // ベースラインを生成
    this.generateBassLine('shop');
    
    // ドラムパターンを生成（軽め）
    this.generateDrumPattern('light');
    
    Tone.Transport.start();
  }
  
  /**
   * ボスBGMを生成・再生
   */
  public async playBossBGM(): Promise<void> {
    await this.init();
    this.stop();
    
    this.tempo = 150;
    this.key = 'D';
    this.mode = 'minor';
    this.intensity = 0.9;
    
    Tone.Transport.bpm.value = this.tempo;
    
    // メロディーパターンを生成
    this.generateMelodyPattern('boss');
    
    // ベースラインを生成
    this.generateBassLine('boss');
    
    // ドラムパターンを生成（激しめ）
    this.generateDrumPattern('intense');
    
    Tone.Transport.start();
  }
  
  /**
   * メロディーパターンを生成
   */
  private generateMelodyPattern(style: 'title' | 'game' | 'shop' | 'boss'): void {
    if (!this.synth) return;
    
    const scale = this.scales[this.key as keyof typeof this.scales]?.[this.mode];
    if (!scale) return;
    const pattern: string[] = [];
    
    // スタイルに応じたメロディーを生成
    switch (style) {
      case 'title':
        // アルペジオ風のパターン
        for (let i = 0; i < 16; i++) {
          if (i % 4 === 0) {
            pattern.push(scale[0]);
          } else if (i % 2 === 0) {
            pattern.push(scale[2]);
          } else {
            pattern.push(scale[4]);
          }
        }
        break;
        
      case 'game':
        // ランダムだが音楽的なパターン
        for (let i = 0; i < 16; i++) {
          const noteIndex = Math.floor(Math.random() * 5);
          pattern.push(scale[noteIndex]);
        }
        break;
        
      case 'shop':
        // ゆったりとしたパターン
        pattern.push(scale[0]);
        pattern.push(scale[2]);
        pattern.push(scale[4]);
        pattern.push(scale[2]);
        break;
        
      case 'boss':
        // 緊迫感のあるパターン
        for (let i = 0; i < 8; i++) {
          pattern.push(scale[0], scale[1]);
        }
        break;
    }
    
    // パターンを再生
    const seq = new Tone.Sequence((time, note) => {
      if (note && this.synth) {
        this.synth.triggerAttackRelease(note as string, '16n', time, this.intensity);
      }
    }, pattern as string[], '16n');
    
    seq.start(0);
  }
  
  /**
   * ベースラインを生成
   */
  private generateBassLine(style: 'title' | 'game' | 'shop' | 'boss'): void {
    if (!this.bassSynth) return;
    
    const bassNotes: string[] = [];
    
    // スタイルに応じたベースラインを生成
    switch (style) {
      case 'title':
        bassNotes.push('C2', 'G2', 'A2', 'F2');
        break;
        
      case 'game':
        bassNotes.push('D2', 'D2', 'G2', 'A2');
        break;
        
      case 'shop':
        bassNotes.push('G2', 'G2', 'C3', 'G2');
        break;
        
      case 'boss':
        bassNotes.push('D2', 'D2', 'D2', 'A2');
        break;
    }
    
    // ベースパターンを再生
    const bassSeq = new Tone.Sequence((time, note) => {
      if (this.bassSynth) {
        this.bassSynth.triggerAttackRelease(note, '4n', time, this.intensity * 0.8);
      }
    }, bassNotes, '4n');
    
    bassSeq.start(0);
  }
  
  /**
   * ドラムパターンを生成
   */
  private generateDrumPattern(style: 'simple' | 'active' | 'light' | 'intense'): void {
    if (!this.drumSynth || !this.hihatSynth) return;
    
    // キックドラムパターン
    const kickPattern: (string | null)[] = [];
    const hihatPattern: (string | null)[] = [];
    
    switch (style) {
      case 'simple':
        kickPattern.push('C1', 'rest', 'rest', 'rest', 'C1', 'rest', 'rest', 'rest');
        hihatPattern.push('rest', 'C4', 'rest', 'C4', 'rest', 'C4', 'rest', 'C4');
        break;
        
      case 'active':
        kickPattern.push('C1', 'rest', 'C1', 'rest', 'C1', 'rest', 'C1', 'rest');
        hihatPattern.push('C4', 'C4', 'C4', 'C4', 'C4', 'C4', 'C4', 'C4');
        break;
        
      case 'light':
        kickPattern.push('C1', 'rest', 'rest', 'rest', 'rest', 'rest', 'C1', 'rest');
        hihatPattern.push('rest', 'rest', 'C4', 'rest', 'rest', 'rest', 'C4', 'rest');
        break;
        
      case 'intense':
        kickPattern.push('C1', 'C1', 'rest', 'C1', 'C1', 'C1', 'rest', 'C1');
        hihatPattern.push('C4', 'C4', 'C4', 'C4', 'C4', 'C4', 'C4', 'C4');
        break;
    }
    
    // キックドラムシーケンス
    const kickSeq = new Tone.Sequence((time, note) => {
      if (note !== 'rest' && this.drumSynth) {
        this.drumSynth.triggerAttackRelease(note as string, '8n', time, this.intensity * 0.9);
      }
    }, kickPattern as string[], '8n');
    
    // ハイハットシーケンス
    const hihatSeq = new Tone.Sequence((time, note) => {
      if (note !== 'rest' && this.hihatSynth) {
        this.hihatSynth.triggerAttackRelease('8n', time, this.intensity * 0.3);
      }
    }, hihatPattern as string[], '8n');
    
    kickSeq.start(0);
    hihatSeq.start(0);
  }
  
  /**
   * 強度を変更（ゲーム状況に応じた動的変化）
   */
  public setIntensity(value: number): void {
    this.intensity = Math.max(0, Math.min(1, value));
    
    // エフェクトのパラメータを調整
    if (this.filter) {
      this.filter.frequency.value = 2 + (this.intensity * 8);
    }
    
    if (this.delay) {
      this.delay.feedback.value = 0.1 + (this.intensity * 0.4);
    }
    
    if (this.reverb) {
      this.reverb.wet.value = 0.2 + (this.intensity * 0.3);
    }
  }
  
  /**
   * テンポを変更
   */
  public setTempo(bpm: number): void {
    this.tempo = Math.max(60, Math.min(200, bpm));
    Tone.Transport.bpm.value = this.tempo;
  }
  
  /**
   * BGMを停止
   */
  public stop(): void {
    Tone.Transport.cancel();
    Tone.Transport.stop();
  }
  
  /**
   * 一時停止
   */
  public pause(): void {
    Tone.Transport.pause();
  }
  
  /**
   * 再開
   */
  public resume(): void {
    Tone.Transport.start();
  }
  
  /**
   * ボリュームを設定
   */
  public setVolume(db: number): void {
    Tone.Destination.volume.value = db;
  }
  
  /**
   * ミュート
   */
  public mute(): void {
    Tone.Destination.mute = true;
  }
  
  /**
   * ミュート解除
   */
  public unmute(): void {
    Tone.Destination.mute = false;
  }
}