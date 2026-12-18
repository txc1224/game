import type { CSSProperties } from 'react';
import { KIND_LABEL, type Kind } from '../game/rules';

/** 食材图:用系统自带的彩色食物表情,各平台都是写实的立体小图 */
const EMOJI: Record<Kind, string> = {
  sausage: '🌭',
  shrimp: '🍤',
  lettuce: '🥬',
  mushroom: '🍄',
  fish: '🐟',
  luncheon: '🍖',
  chicken: '🍗',
  fishcake: '🍥',
  squid: '🦑',
};

export function Food({
  kind,
  className,
  style,
}: {
  kind: Kind;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      role="img"
      aria-label={KIND_LABEL[kind]}
      className={`food${className ? ` ${className}` : ''}`}
      style={style}
    >
      {EMOJI[kind]}
    </span>
  );
}

/** 鸳鸯锅:红汤白汤一分为二,炉火在下面烧,热气往上冒 */
export function Hotpot({ className }: { className?: string }) {
  return (
    <svg
      className={`pot${className ? ` ${className}` : ''}`}
      viewBox="0 0 220 180"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="pot-red" cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#f0553a" />
          <stop offset="0.6" stopColor="#d8321f" />
          <stop offset="1" stopColor="#a8230f" />
        </radialGradient>
        <radialGradient id="pot-white" cx="45%" cy="35%" r="75%">
          <stop offset="0" stopColor="#fffdf4" />
          <stop offset="0.7" stopColor="#f4e9cf" />
          <stop offset="1" stopColor="#dcc9a0" />
        </radialGradient>
        <linearGradient id="pot-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#55505a" />
          <stop offset="1" stopColor="#1d1a20" />
        </linearGradient>
        <clipPath id="pot-broth">
          <circle cx="110" cy="84" r="64" />
        </clipPath>
      </defs>

      {/* 热气 */}
      <g className="steam" fill="none" stroke="#fff" strokeLinecap="round">
        <path className="steam__wisp steam__wisp--1" d="M70 52c-8-10 8-18 0-30" strokeWidth="7" />
        <path className="steam__wisp steam__wisp--2" d="M112 44c-9-11 9-20 0-34" strokeWidth="8" />
        <path className="steam__wisp steam__wisp--3" d="M152 52c-8-10 8-18 0-30" strokeWidth="7" />
      </g>

      {/* 炉子和火 */}
      <rect x="46" y="146" width="128" height="12" rx="5" fill="#2b2730" />
      <rect x="62" y="156" width="96" height="10" rx="4" fill="#1b181e" />
      <g className="flame">
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d="M0 0c-6-8-3-14 0-20c3 6 6 12 0 20z"
            fill={i % 2 ? '#ffb238' : '#ff7a1f'}
            transform={`translate(${66 + i * 11} 150) scale(${i % 2 ? 0.8 : 1})`}
          />
        ))}
      </g>

      {/* 锅耳 */}
      <rect x="18" y="72" width="24" height="22" rx="7" fill="url(#pot-rim)" />
      <rect x="178" y="72" width="24" height="22" rx="7" fill="url(#pot-rim)" />

      {/* 锅体与汤 */}
      <circle cx="110" cy="84" r="76" fill="url(#pot-rim)" />
      <circle cx="110" cy="84" r="66" fill="#8c2a16" />
      <g clipPath="url(#pot-broth)">
        <circle cx="110" cy="84" r="64" fill="url(#pot-white)" />
        <path
          d="M110 20a64 64 0 0 1 0 128a32 32 0 0 1 0-64a32 32 0 0 0 0-64z"
          fill="url(#pot-red)"
        />
        {/* 红汤:辣椒、花椒、鸭血 */}
        <g fill="#8f1a0c">
          <path d="M62 62l26 8-3 5-26-8z" />
          <path d="M60 112l24-12 3 5-24 12z" />
          <path d="M96 128l20 6-2 5-20-6z" />
        </g>
        <g fill="#f6b433">
          <path d="M64 64l24 7-1 2-24-7z" />
          <path d="M62 113l22-11 1 2-22 11z" />
        </g>
        <circle cx="70" cy="88" r="3" fill="#6b1208" />
        <circle cx="84" cy="100" r="2.4" fill="#6b1208" />
        <circle cx="62" cy="76" r="2.4" fill="#6b1208" />
        <g fill="#8c1d2d" stroke="#5e0f1c" strokeWidth="1">
          <rect x="74" y="120" width="13" height="13" rx="2" />
          <rect x="120" y="132" width="12" height="12" rx="2" />
        </g>
        {/* 白汤:葱段、香菇、豆腐 */}
        <g fill="#7cc44a" stroke="#4f8f26" strokeWidth="1">
          <rect x="146" y="58" width="22" height="8" rx="4" transform="rotate(-18 157 62)" />
          <rect x="150" y="112" width="22" height="8" rx="4" transform="rotate(16 161 116)" />
        </g>
        <g fill="#d9b485" stroke="#a9824f" strokeWidth="1">
          <ellipse cx="132" cy="82" rx="10" ry="6" />
          <ellipse cx="152" cy="92" rx="8" ry="5" />
        </g>
        <g fill="#fffdf5" stroke="#d9c9a4" strokeWidth="1">
          <rect x="124" y="52" width="11" height="11" rx="2" />
          <rect x="168" y="74" width="11" height="11" rx="2" />
        </g>
        {/* 油光 */}
        <ellipse cx="84" cy="52" rx="22" ry="9" fill="#fff" opacity="0.18" />
        <ellipse cx="146" cy="118" rx="18" ry="7" fill="#fff" opacity="0.5" />
      </g>
    </svg>
  );
}
