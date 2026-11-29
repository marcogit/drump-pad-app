export interface PadConfig {
  id: string;
  keyLabel: string;
  name: string;
  source: number;
}

export interface SoundKit {
  id: string;
  name: string;
  subtitle: string;
  isCustom?: boolean;
  palette: string[][];
  pads: PadConfig[];
}

export interface LibrarySound {
  key: string;
  kitName: string;
  name: string;
  source: number;
}

export interface LessonConfig {
  id: string;
  title: string;
  subtitle: string;
  source: number;
}

export const ORIGINAL_PADS: PadConfig[] = [
  { id: 'pad1', keyLabel: '1', name: 'Bass Shot', source: require('../../assets/sounds/dp_bass_shot.wav') },
  { id: 'pad2', keyLabel: '2', name: 'Vocal Melody', source: require('../../assets/sounds/dp_vocal_melody.wav') },
  { id: 'pad3', keyLabel: '3', name: 'Vocal FX', source: require('../../assets/sounds/dp_vocal_fx.wav') },
  { id: 'pad4', keyLabel: '4', name: 'Cymbal', source: require('../../assets/sounds/dp_cymbal.wav') },
  { id: 'pad5', keyLabel: 'Q', name: 'Duduk', source: require('../../assets/sounds/dp_duduk.wav') },
  { id: 'pad6', keyLabel: 'W', name: 'Vocal', source: require('../../assets/sounds/dp_vocal.wav') },
  { id: 'pad7', keyLabel: 'E', name: 'Synth Chord', source: require('../../assets/sounds/dp_chordB.wav') },
  { id: 'pad8', keyLabel: 'R', name: 'Pluck Arp', source: require('../../assets/sounds/dp_arp_pluckA.wav') },
  { id: 'pad9', keyLabel: 'A', name: 'Rim Shot', source: require('../../assets/sounds/dp_rim.wav') },
  { id: 'pad10', keyLabel: 'S', name: 'Open Hat', source: require('../../assets/sounds/dp_open_hat.wav') },
  { id: 'pad11', keyLabel: 'D', name: 'Hi-Hat Roll', source: require('../../assets/sounds/dp_hihat_roll.wav') },
  { id: 'pad12', keyLabel: 'F', name: 'Water Drop', source: require('../../assets/sounds/dp_water_drop.wav') },
  { id: 'pad13', keyLabel: 'Z', name: 'Kick', source: require('../../assets/sounds/dp_kick.wav') },
  { id: 'pad14', keyLabel: 'X', name: 'Hi-Hat', source: require('../../assets/sounds/dp_closed_hihat.wav') },
  { id: 'pad15', keyLabel: 'C', name: 'Snare', source: require('../../assets/sounds/dp_snare.wav') },
  { id: 'pad16', keyLabel: 'V', name: 'Clap', source: require('../../assets/sounds/dp_clap.wav') },
];

export const POP_PADS: PadConfig[] = [
  { id: 'pad1', keyLabel: '1', name: 'Sub Bass', source: require('../../assets/sounds/pop/pop_sub_bass.wav') },
  { id: 'pad2', keyLabel: '2', name: 'Lead Arp', source: require('../../assets/sounds/pop/pop_lead_melody.wav') },
  { id: 'pad3', keyLabel: '3', name: 'Air Sweep', source: require('../../assets/sounds/pop/pop_sweep_fx.wav') },
  { id: 'pad4', keyLabel: '4', name: 'Pop Crash', source: require('../../assets/sounds/pop/pop_crash.wav') },
  { id: 'pad5', keyLabel: 'Q', name: 'Marimba', source: require('../../assets/sounds/pop/pop_pluck.wav') },
  { id: 'pad6', keyLabel: 'W', name: 'FM Bell', source: require('../../assets/sounds/pop/pop_bell.wav') },
  { id: 'pad7', keyLabel: 'E', name: 'Maj7 Chord', source: require('../../assets/sounds/pop/pop_chord_maj.wav') },
  { id: 'pad8', keyLabel: 'R', name: 'Min7 Chord', source: require('../../assets/sounds/pop/pop_chord_min.wav') },
  { id: 'pad9', keyLabel: 'A', name: 'Finger Snap', source: require('../../assets/sounds/pop/pop_snap.wav') },
  { id: 'pad10', keyLabel: 'S', name: 'Open Hat', source: require('../../assets/sounds/pop/pop_open_hat.wav') },
  { id: 'pad11', keyLabel: 'D', name: 'Shaker', source: require('../../assets/sounds/pop/pop_shaker.wav') },
  { id: 'pad12', keyLabel: 'F', name: 'Perc Tom', source: require('../../assets/sounds/pop/pop_perc_tom.wav') },
  { id: 'pad13', keyLabel: 'Z', name: 'Pop Kick', source: require('../../assets/sounds/pop/pop_kick.wav') },
  { id: 'pad14', keyLabel: 'X', name: 'Closed Hat', source: require('../../assets/sounds/pop/pop_closed_hat.wav') },
  { id: 'pad15', keyLabel: 'C', name: 'Pop Snare', source: require('../../assets/sounds/pop/pop_snare.wav') },
  { id: 'pad16', keyLabel: 'V', name: 'Pop Clap', source: require('../../assets/sounds/pop/pop_clap.wav') },
];

export const REGGAETON_PADS: PadConfig[] = [
  { id: 'pad1', keyLabel: '1', name: 'Dembow Sub', source: require('../../assets/sounds/reggaeton/reg_sub.wav') },
  { id: 'pad2', keyLabel: '2', name: 'Trompeta', source: require('../../assets/sounds/reggaeton/reg_brass.wav') },
  { id: 'pad3', keyLabel: '3', name: 'Bocina', source: require('../../assets/sounds/reggaeton/reg_horn.wav') },
  { id: 'pad4', keyLabel: '4', name: 'Crash', source: require('../../assets/sounds/reggaeton/reg_crash.wav') },
  { id: 'pad5', keyLabel: 'Q', name: 'Moombah', source: require('../../assets/sounds/reggaeton/reg_lead.wav') },
  { id: 'pad6', keyLabel: 'W', name: 'Marimba', source: require('../../assets/sounds/reggaeton/reg_marimba.wav') },
  { id: 'pad7', keyLabel: 'E', name: 'Marimba 2', source: require('../../assets/sounds/reggaeton/reg_stab.wav') },
  { id: 'pad8', keyLabel: 'R', name: 'Guitarra', source: require('../../assets/sounds/reggaeton/reg_chord.wav') },
  { id: 'pad9', keyLabel: 'A', name: 'Timbal', source: require('../../assets/sounds/reggaeton/reg_timbal.wav') },
  { id: 'pad10', keyLabel: 'S', name: 'Cencerro', source: require('../../assets/sounds/reggaeton/reg_cowbell.wav') },
  { id: 'pad11', keyLabel: 'D', name: 'Maraca', source: require('../../assets/sounds/reggaeton/reg_shaker.wav') },
  { id: 'pad12', keyLabel: 'F', name: 'Güiro', source: require('../../assets/sounds/reggaeton/reg_guiro.wav') },
  { id: 'pad13', keyLabel: 'Z', name: 'Dembow Kick', source: require('../../assets/sounds/reggaeton/reg_kick.wav') },
  { id: 'pad14', keyLabel: 'X', name: 'Closed Hat', source: require('../../assets/sounds/reggaeton/reg_hat.wav') },
  { id: 'pad15', keyLabel: 'C', name: 'Dembow Snare', source: require('../../assets/sounds/reggaeton/reg_snare.wav') },
  { id: 'pad16', keyLabel: 'V', name: 'Palito', source: require('../../assets/sounds/reggaeton/reg_rim_clap.wav') },
];

export const HIPHOP_PADS: PadConfig[] = [
  { id: 'pad1', keyLabel: '1', name: '808 Sub', source: require('../../assets/sounds/hiphop/hh_808.wav') },
  { id: 'pad2', keyLabel: '2', name: 'Scratch', source: require('../../assets/sounds/hiphop/hh_scratch.wav') },
  { id: 'pad3', keyLabel: '3', name: 'Horn Hit', source: require('../../assets/sounds/hiphop/hh_horn.wav') },
  { id: 'pad4', keyLabel: '4', name: 'Crash', source: require('../../assets/sounds/hiphop/hh_crash.wav') },
  { id: 'pad5', keyLabel: 'Q', name: 'Rhodes', source: require('../../assets/sounds/hiphop/hh_rhodes.wav') },
  { id: 'pad6', keyLabel: 'W', name: 'Boom Bass', source: require('../../assets/sounds/hiphop/hh_bass.wav') },
  { id: 'pad7', keyLabel: 'E', name: 'Jazz Chord', source: require('../../assets/sounds/hiphop/hh_jazz.wav') },
  { id: 'pad8', keyLabel: 'R', name: 'Lo-Fi Bell', source: require('../../assets/sounds/hiphop/hh_bell.wav') },
  { id: 'pad9', keyLabel: 'A', name: 'Rim Click', source: require('../../assets/sounds/hiphop/hh_rim.wav') },
  { id: 'pad10', keyLabel: 'S', name: 'Open Hat', source: require('../../assets/sounds/hiphop/hh_open_hat.wav') },
  { id: 'pad11', keyLabel: 'D', name: 'Vinyl Dust', source: require('../../assets/sounds/hiphop/hh_vinyl.wav') },
  { id: 'pad12', keyLabel: 'F', name: 'Perc Snap', source: require('../../assets/sounds/hiphop/hh_snap.wav') },
  { id: 'pad13', keyLabel: 'Z', name: 'Boom Kick', source: require('../../assets/sounds/hiphop/hh_kick.wav') },
  { id: 'pad14', keyLabel: 'X', name: 'Tight Hat', source: require('../../assets/sounds/hiphop/hh_hat.wav') },
  { id: 'pad15', keyLabel: 'C', name: 'Crisp Snare', source: require('../../assets/sounds/hiphop/hh_snare.wav') },
  { id: 'pad16', keyLabel: 'V', name: 'Heavy Clap', source: require('../../assets/sounds/hiphop/hh_clap.wav') },
];

export const FUNNY_PADS: PadConfig[] = [
  { id: 'pad1', keyLabel: '1', name: 'Boing!', source: require('../../assets/sounds/funny/fun_boing.wav') },
  { id: 'pad2', keyLabel: '2', name: 'Slide Up', source: require('../../assets/sounds/funny/fun_slide_up.wav') },
  { id: 'pad3', keyLabel: '3', name: 'Slide Down', source: require('../../assets/sounds/funny/fun_slide_down.wav') },
  { id: 'pad4', keyLabel: '4', name: 'Laser Pew', source: require('../../assets/sounds/funny/fun_laser.wav') },
  { id: 'pad5', keyLabel: 'Q', name: 'Duck Quack', source: require('../../assets/sounds/funny/fun_duck.wav') },
  { id: 'pad6', keyLabel: 'W', name: 'Bloop', source: require('../../assets/sounds/funny/fun_bloop.wav') },
  { id: 'pad7', keyLabel: 'E', name: 'UFO Wobble', source: require('../../assets/sounds/funny/fun_ufo.wav') },
  { id: 'pad8', keyLabel: 'R', name: 'Spring', source: require('../../assets/sounds/funny/fun_spring.wav') },
  { id: 'pad9', keyLabel: 'A', name: 'Bonk!', source: require('../../assets/sounds/funny/fun_bonk.wav') },
  { id: 'pad10', keyLabel: 'S', name: 'Bubble Pop', source: require('../../assets/sounds/funny/fun_pop.wav') },
  { id: 'pad11', keyLabel: 'D', name: 'Squeak', source: require('../../assets/sounds/funny/fun_squeak.wav') },
  { id: 'pad12', keyLabel: 'F', name: 'Zing!', source: require('../../assets/sounds/funny/fun_zing.wav') },
  { id: 'pad13', keyLabel: 'Z', name: 'Fart Bass', source: require('../../assets/sounds/funny/fun_fart.wav') },
  { id: 'pad14', keyLabel: 'X', name: 'Rubber', source: require('../../assets/sounds/funny/fun_rubber.wav') },
  { id: 'pad15', keyLabel: 'C', name: 'Buzzer', source: require('../../assets/sounds/funny/fun_buzzer.wav') },
  { id: 'pad16', keyLabel: 'V', name: 'Tada!', source: require('../../assets/sounds/funny/fun_tada.wav') },
];

export const TECHNO_PADS: PadConfig[] = [
  { id: 'pad1', keyLabel: '1', name: 'Rumble Sub', source: require('../../assets/sounds/techno/tec_rumble.wav') },
  { id: 'pad2', keyLabel: '2', name: 'Acid 303', source: require('../../assets/sounds/techno/tec_acid.wav') },
  { id: 'pad3', keyLabel: '3', name: 'Noise Sweep', source: require('../../assets/sounds/techno/tec_sweep.wav') },
  { id: 'pad4', keyLabel: '4', name: 'Industrial', source: require('../../assets/sounds/techno/tec_industrial.wav') },
  { id: 'pad5', keyLabel: 'Q', name: 'FM Stab', source: require('../../assets/sounds/techno/tec_fm_stab.wav') },
  { id: 'pad6', keyLabel: 'W', name: 'Dark Arp', source: require('../../assets/sounds/techno/tec_arp.wav') },
  { id: 'pad7', keyLabel: 'E', name: 'Rave Chord', source: require('../../assets/sounds/techno/tec_rave.wav') },
  { id: 'pad8', keyLabel: 'R', name: 'Metal Ping', source: require('../../assets/sounds/techno/tec_ping.wav') },
  { id: 'pad9', keyLabel: 'A', name: '909 Rim', source: require('../../assets/sounds/techno/tec_rim.wav') },
  { id: 'pad10', keyLabel: 'S', name: '909 Open', source: require('../../assets/sounds/techno/tec_open_hat.wav') },
  { id: 'pad11', keyLabel: 'D', name: '909 Ride', source: require('../../assets/sounds/techno/tec_ride.wav') },
  { id: 'pad12', keyLabel: 'F', name: 'Zap Perc', source: require('../../assets/sounds/techno/tec_zap.wav') },
  { id: 'pad13', keyLabel: 'Z', name: '909 Kick', source: require('../../assets/sounds/techno/tec_kick.wav') },
  { id: 'pad14', keyLabel: 'X', name: '909 Hat', source: require('../../assets/sounds/techno/tec_hat.wav') },
  { id: 'pad15', keyLabel: 'C', name: '909 Snare', source: require('../../assets/sounds/techno/tec_snare.wav') },
  { id: 'pad16', keyLabel: 'V', name: '909 Clap', source: require('../../assets/sounds/techno/tec_clap.wav') },
];

export const NUMETAL_PADS: PadConfig[] = [
  { id: 'pad1', keyLabel: '1', name: 'Piano Motif', source: require('../../assets/sounds/numetal/nm_piano_motif.wav') },
  { id: 'pad2', keyLabel: '2', name: 'Numb Synth', source: require('../../assets/sounds/numetal/nm_synth_melody.wav') },
  { id: 'pad3', keyLabel: '3', name: 'Clean Arp', source: require('../../assets/sounds/numetal/nm_clean_arp.wav') },
  { id: 'pad4', keyLabel: '4', name: 'String Riff', source: require('../../assets/sounds/numetal/nm_string_riff.wav') },
  { id: 'pad5', keyLabel: 'Q', name: 'Drop D Riff', source: require('../../assets/sounds/numetal/nm_drop_riff.wav') },
  { id: 'pad6', keyLabel: 'W', name: 'Power Dm', source: require('../../assets/sounds/numetal/nm_power_dm.wav') },
  { id: 'pad7', keyLabel: 'E', name: 'Power Bb', source: require('../../assets/sounds/numetal/nm_power_bb.wav') },
  { id: 'pad8', keyLabel: 'R', name: 'Piano Chord', source: require('../../assets/sounds/numetal/nm_piano.wav') },
  { id: 'pad9', keyLabel: 'A', name: 'Drop Bass', source: require('../../assets/sounds/numetal/nm_sub_bass.wav') },
  { id: 'pad10', keyLabel: 'S', name: 'Open Hat', source: require('../../assets/sounds/numetal/nm_open_hat.wav') },
  { id: 'pad11', keyLabel: 'D', name: 'Rock Crash', source: require('../../assets/sounds/numetal/nm_china.wav') },
  { id: 'pad12', keyLabel: 'F', name: 'Rock Tom', source: require('../../assets/sounds/numetal/nm_tom.wav') },
  { id: 'pad13', keyLabel: 'Z', name: 'Nu Kick', source: require('../../assets/sounds/numetal/nm_kick.wav') },
  { id: 'pad14', keyLabel: 'X', name: 'Closed Hat', source: require('../../assets/sounds/numetal/nm_closed_hat.wav') },
  { id: 'pad15', keyLabel: 'C', name: 'Crack Snare', source: require('../../assets/sounds/numetal/nm_snare.wav') },
  { id: 'pad16', keyLabel: 'V', name: 'Stomp Snare', source: require('../../assets/sounds/numetal/nm_stomp_snare.wav') },
];

export const CUSTOM_PADS: PadConfig[] = ORIGINAL_PADS.map((p) => ({
  id: p.id,
  keyLabel: p.keyLabel,
  name: 'Empty',
  source: 0,
}));

export const ALL_LIBRARY_SOUNDS: LibrarySound[] = [
  ...ORIGINAL_PADS.map((p) => ({ key: `original:${p.id}`, kitName: 'Original', name: p.name, source: p.source })),
  ...POP_PADS.map((p) => ({ key: `pop:${p.id}`, kitName: 'Pop Studio', name: p.name, source: p.source })),
  ...REGGAETON_PADS.map((p) => ({ key: `reggaeton:${p.id}`, kitName: 'Reguetón', name: p.name, source: p.source })),
  ...HIPHOP_PADS.map((p) => ({ key: `hiphop:${p.id}`, kitName: 'Hip Hop', name: p.name, source: p.source })),
  ...FUNNY_PADS.map((p) => ({ key: `funny:${p.id}`, kitName: 'Graciosos', name: p.name, source: p.source })),
  ...TECHNO_PADS.map((p) => ({ key: `techno:${p.id}`, kitName: 'Tecno', name: p.name, source: p.source })),
  ...NUMETAL_PADS.map((p) => ({ key: `numetal:${p.id}`, kitName: 'Nu Metal 2000s', name: p.name, source: p.source })),
];

export const SOUND_KITS: SoundKit[] = [
  {
    id: 'original',
    name: 'Original',
    subtitle: 'drum-pad.com Classic Pack',
    palette: [
      ['#4a148c', '#6a1b9a', '#8e24aa', '#ab47bc'],
      ['#0d47a1', '#1565c0', '#1e88e5', '#29b6f6'],
      ['#1b5e20', '#2e7d32', '#43a047', '#66bb6a'],
      ['#bf360c', '#d84315', '#f4511e', '#ff7043'],
    ],
    pads: ORIGINAL_PADS,
  },
  {
    id: 'pop',
    name: 'Pop Studio',
    subtitle: 'Modern Dance-Pop & Synth',
    palette: [
      ['#880e4f', '#ad1457', '#d81b60', '#f06292'],
      ['#004d40', '#00695c', '#00897b', '#26a69a'],
      ['#9a3412', '#c2410c', '#ea580c', '#fb923c'],
      ['#312e81', '#4338ca', '#6366f1', '#818cf8'],
    ],
    pads: POP_PADS,
  },
  {
    id: 'reggaeton',
    name: 'Reguetón',
    subtitle: 'Dembow, Timbal, Brass & Sub',
    palette: [
      ['#7f1d1d', '#991b1b', '#dc2626', '#f87171'],
      ['#713f12', '#a16207', '#eab308', '#facc15'],
      ['#064e3b', '#047857', '#10b981', '#34d399'],
      ['#7c2d12', '#c2410c', '#f97316', '#fb923c'],
    ],
    pads: REGGAETON_PADS,
  },
  {
    id: 'hiphop',
    name: 'Hip Hop',
    subtitle: '808 Sub, Rhodes, Vinyl & Boom Bap',
    palette: [
      ['#78350f', '#92400e', '#d97706', '#fbbf24'],
      ['#4c1d95', '#5b21b6', '#7c3aed', '#a78bfa'],
      ['#1e293b', '#334155', '#475569', '#64748b'],
      ['#881337', '#be123c', '#e11d48', '#fb7185'],
    ],
    pads: HIPHOP_PADS,
  },
  {
    id: 'funny',
    name: 'Graciosos',
    subtitle: 'Cartoon, Boing, Duck & FX',
    palette: [
      ['#701a75', '#a21caf', '#d946ef', '#f0abfc'],
      ['#164e63', '#0e7490', '#06b6d4', '#22d3ee'],
      ['#365314', '#4d7c0f', '#84cc16', '#bef264'],
      ['#7c2d12', '#ea580c', '#fb923c', '#fdba74'],
    ],
    pads: FUNNY_PADS,
  },
  {
    id: 'techno',
    name: 'Tecno',
    subtitle: '909 Drums, Acid 303 & Industrial',
    palette: [
      ['#172554', '#1e3a8a', '#2563eb', '#60a5fa'],
      ['#2e1065', '#4c1d95', '#6d28d9', '#8b5cf6'],
      ['#052e16', '#14532d', '#16a34a', '#4ade80'],
      ['#450a0a', '#7f1d1d', '#b91c1c', '#ef4444'],
    ],
    pads: TECHNO_PADS,
  },
  {
    id: 'numetal',
    name: 'Nu Metal 2000s',
    subtitle: 'Melodic Piano, Drop D Guitars & Studio Drums',
    palette: [
      ['#450a0a', '#7f1d1d', '#b91c1c', '#ef4444'],
      ['#431407', '#7c2d12', '#c2410c', '#f97316'],
      ['#0f172a', '#1e293b', '#334155', '#64748b'],
      ['#14532d', '#15803d', '#22c55e', '#4ade80'],
    ],
    pads: NUMETAL_PADS,
  },
  {
    id: 'custom',
    name: 'Custom',
    subtitle: 'Pick any sound or record your voice',
    isCustom: true,
    palette: [
      ['#0e7490', '#0891b2', '#06b6d4', '#22d3ee'],
      ['#9f1239', '#be123c', '#e11d48', '#fb7185'],
      ['#3f6212', '#4d7c0f', '#65a30d', '#84cc16'],
      ['#6b21a8', '#7e22ce', '#9333ea', '#a855f7'],
    ],
    pads: CUSTOM_PADS,
  },
];

export const PADS: PadConfig[] = ORIGINAL_PADS;

export const LESSONS: LessonConfig[] = [
  { id: 'lesson1', title: 'Lesson 1', subtitle: 'Basic Kick & Snare Groove', source: require('../../assets/lessons/Beatmaker_lesson_1.mp3') },
  { id: 'lesson2', title: 'Lesson 2', subtitle: 'Adding Hi-Hats', source: require('../../assets/lessons/Beatmaker_lesson_2.mp3') },
  { id: 'lesson3', title: 'Lesson 3', subtitle: 'Open Hat & Clap', source: require('../../assets/lessons/Beatmaker_lesson_3.mp3') },
  { id: 'lesson4', title: 'Lesson 4', subtitle: 'Syncopated Rhythm', source: require('../../assets/lessons/Beatmaker_lesson_4.mp3') },
  { id: 'lesson5', title: 'Lesson 5', subtitle: 'Synth & Bass Hits', source: require('../../assets/lessons/Beatmaker_lesson_5.mp3') },
  { id: 'lesson6', title: 'Lesson 6', subtitle: 'Vocal Chops & FX', source: require('../../assets/lessons/Beatmaker_lesson_6.mp3') },
  { id: 'lesson7', title: 'Lesson 7', subtitle: 'Melodic Finger Drumming', source: require('../../assets/lessons/Beatmaker_lesson_7.mp3') },
  { id: 'lesson8', title: 'Lesson 8', subtitle: 'Full Beat Performance', source: require('../../assets/lessons/Beatmaker_lesson_8.mp3') },
];
