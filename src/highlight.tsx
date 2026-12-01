import React from 'react';

// Warna One Dark Pro
const RULES: [RegExp, string][] = [
  [/^\/\/.*/, '#5c6370'],
  [/^"[^"]*"?/, '#98c379'],
  [/^(async|function|const|await|if|throw|new|return)\b/, '#c678dd'],
  [/^(boolean|string|number)\b/, '#e5c07b'],
  [/^(false|true|null)\b/, '#d19a66'],
  [/^Error\b/, '#e5c07b'],
  [/^[A-Za-z_$][\w$]*(?=\()/, '#61afef'],
  [/^[A-Za-z_$][\w$]*(?=\s*:)/, '#e06c75'],
  [/^[A-Za-z_$][\w$]*/, '#abb2bf'],
  [/^\s+/, '#abb2bf'],
  [/^./, '#56b6c2'],
];

type Token = {text: string; color: string};

const tokenize = (line: string): Token[] => {
  const tokens: Token[] = [];
  let rest = line;
  while (rest.length > 0) {
    for (const [re, color] of RULES) {
      const m = rest.match(re);
      if (m) {
        tokens.push({text: m[0], color});
        rest = rest.slice(m[0].length);
        break;
      }
    }
  }
  return tokens;
};

// Render hanya `count` karakter pertama, warna token tetap stabil.
export const HighlightedLine: React.FC<{text: string; count: number}> = ({text, count}) => {
  const out: React.ReactNode[] = [];
  let used = 0;
  tokenize(text).forEach((t, i) => {
    if (used >= count) return;
    const take = Math.min(t.text.length, count - used);
    out.push(
      <span key={i} style={{color: t.color}}>
        {t.text.slice(0, take)}
      </span>,
    );
    used += take;
  });
  return <>{out}</>;
};
