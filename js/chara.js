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
