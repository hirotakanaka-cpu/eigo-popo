// 案内役「だるま」の絵（SVG）。ふわふわの毛につつまれた、だるまの形のキャラクター
// 毛のふわふわは SVG フィルター（ノイズで輪郭をゆらす）で表現している。
// 同じ画面に何体も出すので、フィルターの id は毎回ちがうものにする。
let CHARA_SEQ = 0;
function charaSVG() {
  const n = ++CHARA_SEQ;
  const fur = `fur${n}`, rim = `rim${n}`, body = `body${n}`, face = `face${n}`, blur = `blur${n}`;
  return `<svg viewBox="0 0 120 124" aria-hidden="true">
  <defs>
    <radialGradient id="${body}" cx="42%" cy="30%" r="75%">
      <stop offset="0" stop-color="#F7F0E6"/><stop offset=".55" stop-color="#E9DCCA"/><stop offset="1" stop-color="#CDB9A0"/>
    </radialGradient>
    <radialGradient id="${face}" cx="45%" cy="40%" r="70%">
      <stop offset="0" stop-color="#FCEBD9"/><stop offset="1" stop-color="#F0D2B6"/>
    </radialGradient>
    <filter id="${fur}" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency=".9 .35" numOctaves="2" seed="9" result="n2"/>
      <feColorMatrix in="n2" type="matrix" values="0 0 0 0 .62  0 0 0 0 .54  0 0 0 0 .45  1.3 0 0 0 -.72" result="speck"/>
      <feComposite in="speck" in2="d" operator="in" result="tex"/>
      <feMerge><feMergeNode in="d"/><feMergeNode in="tex"/></feMerge>
    </filter>
    <filter id="${rim}" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="5" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="${blur}"><feGaussianBlur stdDeviation="1.6"/></filter>
  </defs>
  <ellipse cx="60" cy="119" rx="34" ry="4" fill="#000" opacity=".08"/>
  <g filter="url(#${fur})">
    <path d="M60 7 C31 7 19 30 18 57 C17 82 13 103 19 111 C29 118 91 118 101 111 C107 103 103 82 102 57 C101 30 89 7 60 7Z" fill="url(#${body})"/>
  </g>
  <ellipse cx="60" cy="58" rx="30" ry="24" fill="url(#${face})"/>
  <g filter="url(#${rim})">
    <ellipse cx="60" cy="58" rx="31.5" ry="25.5" fill="none" stroke="#DCC9B1" stroke-width="4"/>
  </g>
  <g class="ch-eyes">
    <circle cx="47.5" cy="56" r="4" fill="#26201E"/><circle cx="48.8" cy="54.7" r="1.2" fill="#fff"/>
    <circle cx="72.5" cy="56" r="4" fill="#26201E"/><circle cx="73.8" cy="54.7" r="1.2" fill="#fff"/>
  </g>
  <g filter="url(#${blur})" opacity=".75">
    <ellipse cx="40" cy="64.5" rx="6.5" ry="4.2" fill="#F29C9C"/>
    <ellipse cx="80" cy="64.5" rx="6.5" ry="4.2" fill="#F29C9C"/>
  </g>
  <path class="ch-smile" d="M55.5 63.5 Q60 68 64.5 63.5" fill="none" stroke="#3B2E2A" stroke-width="1.8" stroke-linecap="round"/>
  <ellipse class="ch-open" opacity="0" cx="60" cy="65.5" rx="3.6" ry="3.2" fill="#9A4E4A"/>
</svg>`;
}
if (typeof module !== 'undefined') module.exports = { charaSVG };

// 会話で「きみ」役になる男の子の絵（オリジナルのイラスト）
let KID_SEQ = 0;
function kidSVG(crop = false) {
  const n = ++KID_SEQ;
  const skin = `kskin${n}`, jacket = `kjk${n}`, hair = `khair${n}`, blur = `kblur${n}`;
  return `<svg viewBox="${crop ? '22 14 76 76' : '0 0 120 120'}" aria-hidden="true">
  <defs>
    <radialGradient id="${skin}" cx="45%" cy="38%" r="70%"><stop offset="0" stop-color="#FCE1C8"/><stop offset="1" stop-color="#F0C29E"/></radialGradient>
    <linearGradient id="${jacket}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C7356"/><stop offset="1" stop-color="#244A37"/></linearGradient>
    <linearGradient id="${hair}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3533"/><stop offset="1" stop-color="#1E1B1A"/></linearGradient>
    <filter id="${blur}"><feGaussianBlur stdDeviation="1.6"/></filter>
  </defs>
  <path d="M14 120 C16 100 30 90 60 90 C90 90 104 100 106 120Z" fill="url(#${jacket})"/>
  <path d="M22 108 C40 102 80 102 98 108 M17 118 C40 111 80 111 103 118" stroke="#1D3D2D" stroke-width="2" fill="none" opacity=".6"/>
  <path d="M42 92 C48 100 72 100 78 92 C74 88 46 88 42 92Z" fill="#2E5E46"/>
  <path d="M60 97 L60 120" stroke="#1D3D2D" stroke-width="2"/>
  <circle cx="30" cy="62" r="6.5" fill="#F0C29E"/><circle cx="90" cy="62" r="6.5" fill="#F0C29E"/>
  <ellipse cx="60" cy="60" rx="30" ry="29.5" fill="url(#${skin})"/>
  <path d="M29 60 C27 34 40 21 60 21 C80 21 93 34 91 60 C89 52 87 47 85 44 C80 42 78 39 74 40 C70 38 66 41 60 39 C54 41 50 38 46 40 C42 39 40 42 35 44 C33 47 31 52 29 60Z" fill="url(#${hair})"/>
  <path d="M37 34 Q39 24 46 26 Q48 17 55 22 Q59 14 64 21 Q70 15 74 24 Q81 22 83 34Z" fill="url(#${hair})"/>
  <path d="M43 48 Q48 45.5 53 47.5 M67 47.5 Q72 45.5 77 48" stroke="#2A2220" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M43 57 Q48 51.5 53 57 M67 57 Q72 51.5 77 57" stroke="#2A2220" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <g filter="url(#${blur})" opacity=".7">
    <ellipse cx="40" cy="67" rx="6" ry="4" fill="#F29C9C"/><ellipse cx="80" cy="67" rx="6" ry="4" fill="#F29C9C"/>
  </g>
  <path d="M47 67 Q60 69 73 67 Q71 82 60 82 Q49 82 47 67Z" fill="#8E3A3A"/>
  <path d="M48.5 67.6 Q60 69.6 71.5 67.6 L70.8 71 Q60 72.6 49.2 71Z" fill="#fff"/>
  <path d="M53 78.5 Q60 75.5 67 78.5 Q64 81.5 60 81.5 Q56 81.5 53 78.5Z" fill="#E07A7A"/>
</svg>`;
}
if (typeof module !== 'undefined') module.exports.kidSVG = kidSVG;
