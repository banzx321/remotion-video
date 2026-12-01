import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {loadFont} from '@remotion/google-fonts/JetBrainsMono';
import {CODE_LINES} from './code';
import {CLOSING, SEGMENTS} from './timings';
import {HighlightedLine} from './highlight';

const {fontFamily} = loadFont();

// ---------- Geometri IDE (koordinat dunia IDE, px) ----------
const W = 1500;
const H = 1800;
const LINE_H = 56;
const CHAR_W = 18; // JetBrains Mono 30px => 0.6em
const FONT = 30;
const GUTTER = 130;
const CODE_X = GUTTER + 20;
const TAB_H = 96;
const EDITOR_TOP = TAB_H + 36;
const TERM_TOP = 1400;

const BG = '#0B0E14';
const BLOOM = '#FFAE42';
const COMMAND = 'bun run dumes.ts';

// ---------- State pengetikan (deterministik per waktu) ----------
const SEG_LINES = SEGMENTS.map((s) => CODE_LINES.map((l, i) => (l.seg === s.id ? i : -1)).filter((i) => i >= 0));

type TypeState = {typed: number[]; curLine: number; curCol: number};

const getState = (t: number): TypeState => {
  const typed = CODE_LINES.map(() => -1);
  let curLine = 0;
  let curCol = 0;
  for (let s = 0; s < SEGMENTS.length; s++) {
    const seg = SEGMENTS[s];
    if (t < seg.start) break;
    const idx = SEG_LINES[s];
    const total = idx.reduce((a, i) => a + CODE_LINES[i].text.length + 1, 0) - 1;
    const p = Math.min(1, (t - seg.start) / ((seg.end - seg.start) * 0.88));
    let n = Math.floor(p * total);
    for (const i of idx) {
      if (n < 0) break;
      const len = CODE_LINES[i].text.length;
      const k = Math.min(len, n);
      typed[i] = k;
      curLine = i;
      curCol = k;
      n -= len + 1;
    }
  }
  return {typed, curLine, curCol};
};

const cursorXY = (st: TypeState) => ({
  x: CODE_X + st.curCol * CHAR_W,
  y: EDITOR_TOP + st.curLine * LINE_H,
});

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- Terminal ----------
const Terminal: React.FC<{t: number}> = ({t}) => {
  const cmdP = interpolate(t, [CLOSING.cmdStart, CLOSING.cmdEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const typedCmd = COMMAND.slice(0, Math.floor(cmdP * COMMAND.length));
  const showError = t >= CLOSING.errorAt;
  const errorGlow = interpolate(t, [CLOSING.errorAt, CLOSING.errorAt + 0.4], [1, 0.45], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const blink = Math.floor(t * 2) % 2 === 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: TERM_TOP,
        width: W,
        height: H - TERM_TOP,
        background: '#090C11',
        borderTop: '1px solid #1b2230',
        fontFamily,
      }}
    >
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 40,
          paddingLeft: 40,
          fontSize: 22,
          letterSpacing: 2,
          color: '#5c6370',
        }}
      >
        <span>PROBLEMS</span>
        <span>OUTPUT</span>
        <span style={{color: '#e6e9ef', borderBottom: `2px solid ${BLOOM}`, paddingBottom: 6}}>TERMINAL</span>
      </div>
      <div style={{padding: '24px 40px', fontSize: FONT, lineHeight: `${LINE_H}px`, color: '#abb2bf'}}>
        <div>
          <span style={{color: '#98c379'}}>~/dumes </span>
          <span style={{color: '#61afef'}}>❯ </span>
          <span style={{color: '#e6e9ef'}}>{typedCmd}</span>
          {!showError && (cmdP > 0 && cmdP < 1 ? true : blink) && (
            <span
              style={{
                display: 'inline-block',
                width: CHAR_W,
                height: 34,
                marginLeft: 2,
                verticalAlign: 'middle',
                background: BLOOM,
                boxShadow: `0 0 14px ${BLOOM}, 0 0 40px rgba(255,174,66,0.6)`,
              }}
            />
          )}
        </div>
        {showError && (
          <div
            style={{
              color: '#ff5f3a',
              fontWeight: 700,
              textShadow: `0 0 ${18 * errorGlow}px rgba(255,95,58,${0.9 * errorGlow}), 0 0 ${48 * errorGlow}px rgba(255,140,40,${0.5 * errorGlow})`,
            }}
          >
            x Error: Made in Banz
          </div>
        )}
      </div>
    </div>
  );
};

// ---------- IDE ----------
const Ide: React.FC<{t: number; st: TypeState}> = ({t, st}) => {
  const {x: cx, y: cy} = cursorXY(st);
  const blink = Math.floor(t * 2.2) % 2 === 0;
  const typingNow = t < CLOSING.descend;
  // kursor tetap menyala sesaat setelah ketikan, lalu berkedip
  const cursorOn = typingNow ? true : false;
  const flicker = 0.85 + 0.15 * Math.sin(t * 23);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: W,
        height: H,
        background: BG,
        borderRadius: 28,
        overflow: 'hidden',
        border: '1px solid #1d2432',
        boxShadow: '0 60px 160px rgba(0,0,0,0.8), 0 0 120px rgba(255,174,66,0.06)',
        fontFamily,
      }}
    >
      {/* Tab bar */}
      <div style={{height: TAB_H, background: '#0F131B', display: 'flex', alignItems: 'flex-end', borderBottom: '1px solid #1b2230'}}>
        <div
          style={{
            height: 72,
            padding: '0 36px',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            background: BG,
            borderTop: `2px solid ${BLOOM}`,
            color: '#e6e9ef',
            fontSize: 26,
          }}
        >
          <span style={{color: '#3178c6', fontWeight: 700, fontSize: 22}}>TS</span>
          <span>dumes.ts</span>
          <span style={{color: '#5c6370', marginLeft: 12}}>●</span>
        </div>
      </div>

      {/* Highlight baris aktif */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: W,
          top: cy,
          height: LINE_H,
          background: 'rgba(255,174,66,0.045)',
          borderTop: '1px solid rgba(255,174,66,0.22)',
          borderBottom: '1px solid rgba(255,174,66,0.22)',
        }}
      />

      {/* Gutter + kode */}
      {CODE_LINES.map((line, i) => {
        const typed = st.typed[i];
        const active = i === st.curLine && typed >= 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              top: EDITOR_TOP + i * LINE_H,
              height: LINE_H,
              lineHeight: `${LINE_H}px`,
              fontSize: FONT,
              whiteSpace: 'pre',
              width: W,
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: 0,
                width: GUTTER - 30,
                textAlign: 'right',
                color: active ? BLOOM : '#4b5263',
              }}
            >
              {typed >= 0 ? i + 1 : ''}
            </span>
            <span
              style={{
                position: 'absolute',
                left: CODE_X,
                textShadow: active ? '0 0 10px rgba(255,174,66,0.28)' : 'none',
              }}
            >
              {typed >= 0 ? <HighlightedLine text={line.text} count={typed} /> : null}
            </span>
          </div>
        );
      })}

      {/* Cursor bloom / halation */}
      {(cursorOn || blink) && t > 0.1 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: cx - 170,
              top: cy + LINE_H / 2 - 170,
              width: 340,
              height: 340,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(255,174,66,${0.38 * flicker}) 0%, rgba(255,140,40,${0.14 * flicker}) 40%, rgba(255,140,40,0) 70%)`,
              mixBlendMode: 'screen',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: cx,
              top: cy + 8,
              width: 4,
              height: LINE_H - 16,
              background: '#FFC46B',
              boxShadow: `0 0 8px ${BLOOM}, 0 0 22px ${BLOOM}, 0 0 60px rgba(255,174,66,0.7)`,
            }}
          />
        </>
      )}

      <Terminal t={t} />
    </div>
  );
};

// ---------- Komposisi + kamera 3D ----------
export const Dumes: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const st = getState(t);

  // Posisi kursor dihaluskan (rata-rata 10 sampel ke belakang) => kamera "mengikuti" dengan lag halus
  let sx = 0;
  let sy = 0;
  const N = 10;
  for (let k = 0; k < N; k++) {
    const p = cursorXY(getState(Math.max(0, frame - k * 4) / fps));
    sx += p.x / N;
    sy += p.y / N;
  }

  // Zoom: dasar 1.0 + "punch" setiap segmen lirik baru + napas pelan
  let punch = 0;
  for (const s of SEGMENTS) {
    const dt = t - s.start;
    if (dt >= 0) punch += 0.09 * Math.exp(-dt * 2.2);
  }
  const followZ = 1.02 + punch + 0.02 * Math.sin(t * 0.7);
  const followFx = Math.min(Math.max(sx + 140, 540 / followZ), W - 540 / followZ);
  const followFy = sy + 170;

  // Turun ke terminal
  const b = interpolate(t, [CLOSING.descend, CLOSING.descend + 0.9], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  // Pull-back penutup
  const c = interpolate(t, [CLOSING.pullStart, CLOSING.pullEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const fx = lerp(lerp(followFx, 640, b), W / 2, c);
  const fy = lerp(lerp(followFy, TERM_TOP + 190, b), H / 2, c);
  const z = lerp(lerp(followZ, 1.3, b), 0.66, c);

  // Tilt 3D
  const rotY = lerp(6 * Math.sin(t * 0.8) + 2 * Math.sin(t * 2.1), -5, c);
  const rotX = lerp(7 + 3 * Math.cos(t * 0.55) - 4 * b, 4, c);
  const rotZ = lerp(0.8 * Math.sin(t * 0.45), 0, c);

  const fade = interpolate(t, [CLOSING.fadeStart, 60.5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{background: '#06080c', perspective: 2200, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: W,
            height: H,
            transformOrigin: '0 0',
            transform: `translate(${540 - fx * z}px, ${960 - fy * z}px) scale(${z})`,
          }}
        >
          <Ide t={t} st={st} />
        </div>
      </AbsoluteFill>

      {/* Vignette */}
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)', pointerEvents: 'none'}}
      />

      {/* Fade-out */}
      <AbsoluteFill style={{background: '#000', opacity: fade, pointerEvents: 'none'}} />

      {/* Audio */}
      <Audio src={staticFile('lagu.mp3')} />
      <Sequence from={Math.round(CLOSING.descend * fps)} durationInFrames={Math.round(1.4 * fps)}>
        <Audio src={staticFile('whoosh.wav')} volume={0.35} />
      </Sequence>
      <Sequence from={Math.round(CLOSING.pullStart * fps)} durationInFrames={Math.round(1.4 * fps)}>
        <Audio src={staticFile('whoosh.wav')} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};
