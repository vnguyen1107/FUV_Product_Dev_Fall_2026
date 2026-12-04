import os

os.makedirs('design-draft/assets/scenes', exist_ok=True)

# 1. Sunrise Da Lat Pine Hills (Rosy Dawn — Light Mode Vivid)
open('design-draft/assets/scenes/scene-01-sunrise.svg', 'w', encoding='utf-8').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 320" width="680" height="320" preserveAspectRatio="xMidYMid slice">
  <title>Da Lat Sunrise Scene</title>
  <defs>
    <linearGradient id="g1" x1="0" y1="0" x2="680" y2="320" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFF0F6"/>
      <stop offset="0.52" stop-color="#FFD6E8"/>
      <stop offset="1" stop-color="#FFAAD0"/>
    </linearGradient>
    <radialGradient id="sun1" cx="566" cy="108" r="148" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFF6B8" stop-opacity="0.95"/>
      <stop offset="0.5" stop-color="#FFE09E" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#FFAAD0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="leftRead1" x1="0" y1="0" x2="440" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFF7FA" stop-opacity="0.86"/>
      <stop offset="0.68" stop-color="#FFF2F7" stop-opacity="0.62"/>
      <stop offset="1" stop-color="#FFF2F7" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="680" height="320" fill="url(#g1)"/>
  <circle cx="566" cy="108" r="148" fill="url(#sun1)"/>
  <circle cx="566" cy="108" r="58" fill="#FFFBE0"/>
  <path d="M416 74 C416 60 430 52 444 56 C452 44 472 44 480 56 C492 56 500 64 500 74 Z" fill="#FFFFFF" opacity="0.85"/>
  <path d="M0 264 Q165 224 335 256 T680 214 V320 H0 Z" fill="#F48FB8" opacity="0.65"/>
  <path d="M290 320 Q465 194 680 232 V320 Z" fill="#DE5494" opacity="0.72"/>
  <polygon points="460,254 478,200 496,254" fill="#C43678" opacity="0.75"/>
  <polygon points="486,262 508,190 530,262" fill="#A50064" opacity="0.68"/>
  <polygon points="624,250 644,192 664,250" fill="#A50064" opacity="0.72"/>
  <path d="M452 126 L456 112 L460 126 L474 130 L460 134 L456 148 L452 134 L438 130 Z" fill="#EC2F95" opacity="0.55"/>
  <rect width="440" height="320" fill="url(#leftRead1)"/>
</svg>''')

# 2. Fresh Mint-Teal Meadow (Duolingo Lush Green/Teal — Mid-Cycle)
open('design-draft/assets/scenes/scene-02-meadow.svg', 'w', encoding='utf-8').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 320" width="680" height="320" preserveAspectRatio="xMidYMid slice">
  <title>Mint Teal Meadow Scene</title>
  <defs>
    <linearGradient id="g2" x1="0" y1="0" x2="680" y2="320" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#E4FBF4"/>
      <stop offset="0.52" stop-color="#AEEEDD"/>
      <stop offset="1" stop-color="#5ED3B6"/>
    </linearGradient>
    <linearGradient id="leftRead2" x1="0" y1="0" x2="440" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#F2FDF9" stop-opacity="0.88"/>
      <stop offset="0.68" stop-color="#EAFAF4" stop-opacity="0.66"/>
      <stop offset="1" stop-color="#EAFAF4" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="680" height="320" fill="url(#g2)"/>
  <polygon points="460,0 535,0 430,320 365,320" fill="#FFFFFF" opacity="0.38"/>
  <polygon points="570,0 632,0 532,320 478,320" fill="#FFFFFF" opacity="0.3"/>
  <circle cx="602" cy="84" r="46" fill="#FFF5CC" opacity="0.9"/>
  <path d="M0 262 Q185 224 375 256 T680 212 V320 H0 Z" fill="#2EB897" opacity="0.58"/>
  <path d="M300 320 Q480 192 680 232 V320 Z" fill="#129477" opacity="0.68"/>
  <circle cx="466" cy="94" r="16" fill="#FFB703"/>
  <circle cx="466" cy="94" r="10" fill="#FFE89E"/>
  <circle cx="642" cy="138" r="12" fill="#FFB703"/>
  <circle cx="642" cy="138" r="7" fill="#FFE89E"/>
  <path d="M516 58 L520 44 L524 58 L538 62 L524 66 L520 80 L516 66 L502 62 Z" fill="#FFFFFF" opacity="0.85"/>
  <rect width="440" height="320" fill="url(#leftRead2)"/>
</svg>''')

# 3. Dramatic Sunset Fire Sky (Duolingo Evening Urgency — Dark Vivid Mode!)
open('design-draft/assets/scenes/scene-03-sunset-fire.svg', 'w', encoding='utf-8').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 320" width="680" height="320" preserveAspectRatio="xMidYMid slice">
  <title>Dramatic Sunset Countdown Scene</title>
  <defs>
    <linearGradient id="g3" x1="0" y1="0" x2="680" y2="320" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#7C1634"/>
      <stop offset="0.48" stop-color="#C83228"/>
      <stop offset="1" stop-color="#FF7B24"/>
    </linearGradient>
    <radialGradient id="sun3" cx="566" cy="196" r="145" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFE066" stop-opacity="0.88"/>
      <stop offset="0.5" stop-color="#FF8C24" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#C83228" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="leftRead3" x1="0" y1="0" x2="435" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#560D24" stop-opacity="0.68"/>
      <stop offset="0.72" stop-color="#7C1634" stop-opacity="0.38"/>
      <stop offset="1" stop-color="#7C1634" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="680" height="320" fill="url(#g3)"/>
  <circle cx="566" cy="196" r="145" fill="url(#sun3)"/>
  <circle cx="566" cy="204" r="62" fill="#FFD15C" opacity="0.85"/>
  <circle cx="566" cy="204" r="90" fill="none" stroke="#FFE082" stroke-width="2" stroke-dasharray="8 8" opacity="0.45"/>
  <path d="M0 270 Q180 236 370 264 T680 228 V320 H0 Z" fill="#6B0F2B" opacity="0.68"/>
  <path d="M320 320 Q488 224 680 252 V320 Z" fill="#4A071C" opacity="0.72"/>
  <path d="M458 84 L462 70 L466 84 L480 88 L466 92 L462 106 L458 92 L444 88 Z" fill="#FFE066" opacity="0.85"/>
  <circle cx="636" cy="78" r="5.5" fill="#FFE066" opacity="0.78"/>
  <circle cx="492" cy="134" r="4" fill="#FFD15C" opacity="0.7"/>
  <rect width="435" height="320" fill="url(#leftRead3)"/>
</svg>''')

# 4. Royal Magenta Starburst Galaxy (Cycle Completed Celebration — Dark Vivid Mode!)
open('design-draft/assets/scenes/scene-04-galaxy-win.svg', 'w', encoding='utf-8').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 320" width="680" height="320" preserveAspectRatio="xMidYMid slice">
  <title>Royal MoMo Starburst Celebration Scene</title>
  <defs>
    <linearGradient id="g4" x1="0" y1="0" x2="680" y2="320" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#4A0033"/>
      <stop offset="0.52" stop-color="#A50064"/>
      <stop offset="1" stop-color="#F23892"/>
    </linearGradient>
    <radialGradient id="halo4" cx="564" cy="156" r="150" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFE885" stop-opacity="0.7"/>
      <stop offset="0.5" stop-color="#FF75B5" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#A50064" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="leftRead4" x1="0" y1="0" x2="420" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#3B0028" stop-opacity="0.65"/>
      <stop offset="0.7" stop-color="#63003E" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#63003E" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="680" height="320" fill="url(#g4)"/>
  <circle cx="564" cy="156" r="150" fill="url(#halo4)"/>
  <polygon points="564,156 485,0 522,0" fill="#FFE885" opacity="0.2"/>
  <polygon points="564,156 598,0 638,0" fill="#FFE885" opacity="0.2"/>
  <polygon points="564,156 680,74 680,114" fill="#FFE885" opacity="0.2"/>
  <path d="M0 274 Q195 236 395 268 T680 234 V320 H0 Z" fill="#380024" opacity="0.58"/>
  <path d="M454 88 L460 70 L466 88 L484 94 L466 100 L460 118 L454 100 L436 94 Z" fill="#FFE57F"/>
  <path d="M640 72 L644 60 L648 72 L660 76 L648 80 L644 92 L640 80 L628 76 Z" fill="#FFFFFF" opacity="0.92"/>
  <rect x="432" y="174" width="14" height="6" rx="3" transform="rotate(-30 432 174)" fill="#7CE7FF" opacity="0.9"/>
  <rect x="642" y="182" width="14" height="6" rx="3" transform="rotate(30 642 182)" fill="#FFE57F" opacity="0.92"/>
  <circle cx="506" cy="48" r="5" fill="#FFE57F" opacity="0.85"/>
  <rect width="420" height="320" fill="url(#leftRead4)"/>
</svg>''')

# 5. Arctic Crystal Glacier Freeze (Duolingo Streak Freeze — Vivid Ice Blue Mode!)
open('design-draft/assets/scenes/scene-05-arctic-freeze.svg', 'w', encoding='utf-8').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 320" width="680" height="320" preserveAspectRatio="xMidYMid slice">
  <title>Arctic Crystal Freeze Scene</title>
  <defs>
    <linearGradient id="g5" x1="0" y1="0" x2="680" y2="320" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#0B3B5B"/>
      <stop offset="0.52" stop-color="#0369A1"/>
      <stop offset="1" stop-color="#38BDF8"/>
    </linearGradient>
    <linearGradient id="leftRead5" x1="0" y1="0" x2="430" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#082F49" stop-opacity="0.68"/>
      <stop offset="0.7" stop-color="#0C4A6E" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#0C4A6E" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="680" height="320" fill="url(#g5)"/>
  <path d="M380 68 Q510 16 668 72 Q530 48 380 96 Z" fill="#BAE6FD" opacity="0.38"/>
  <polygon points="395,320 476,184 556,320" fill="#7DD3FC" opacity="0.38"/>
  <polygon points="476,184 518,320 556,320" fill="#E0F2FE" opacity="0.42"/>
  <polygon points="512,320 602,154 680,278 680,320" fill="#BAE6FD" opacity="0.45"/>
  <polygon points="602,154 646,320 680,320 680,278" fill="#38BDF8" opacity="0.42"/>
  <polygon points="456,84 473.3,94 473.3,114 456,124 438.7,114 438.7,94" fill="#E0F7FF" opacity="0.78"/>
  <polygon points="638,62 651.9,70 651.9,86 638,94 624.1,86 624.1,70" fill="#FFFFFF" opacity="0.85"/>
  <circle cx="526" cy="62" r="5" fill="#E0F7FF" opacity="0.78"/>
  <rect width="430" height="320" fill="url(#leftRead5)"/>
</svg>''')

# 6. Festive Golden Tet Apricot (For 2x2 Small Widget — Rich Warm Gold + Coral Halo so White Mascot Pops)
open('design-draft/assets/scenes/scene-06-tet-gold.svg', 'w', encoding='utf-8').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320" preserveAspectRatio="xMidYMid slice">
  <title>Festive Tet Blossom Small Widget Scene</title>
  <defs>
    <linearGradient id="g6" x1="0" y1="0" x2="320" y2="320" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FFF8EB"/>
      <stop offset="0.52" stop-color="#FFE094"/>
      <stop offset="1" stop-color="#F59E0B"/>
    </linearGradient>
  </defs>
  <rect width="320" height="320" fill="url(#g6)"/>
  <circle cx="252" cy="226" r="84" fill="#F97316" opacity="0.28"/>
  <path d="M0 254 Q110 214 225 244 T320 216 V320 H0 Z" fill="#EA580C" opacity="0.38"/>
  <g fill="#FF4D6D" opacity="0.82">
    <circle cx="46" cy="226" r="6.5"/><circle cx="58" cy="220" r="6.5"/><circle cx="62" cy="233" r="6.5"/><circle cx="50" cy="239" r="6.5"/>
  </g>
  <circle cx="54" cy="229" r="3.8" fill="#FFF3B0"/>
  <circle cx="274" cy="126" r="5.5" fill="#E11D48" opacity="0.55"/>
</svg>''')

# 7. Cozy Lavender-Sky Vault (For In-App QuyDetail Widget)
open('design-draft/assets/scenes/scene-07-inapp-vault.svg', 'w', encoding='utf-8').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 320" width="680" height="320" preserveAspectRatio="xMidYMid slice">
  <title>Cozy In-App Vault Widget Scene</title>
  <defs>
    <linearGradient id="g7" x1="0" y1="0" x2="680" y2="320" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#F6F3FF"/>
      <stop offset="0.52" stop-color="#E6DEFF"/>
      <stop offset="1" stop-color="#F9C6E2"/>
    </linearGradient>
    <linearGradient id="leftRead7" x1="0" y1="0" x2="435" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#FAF8FF" stop-opacity="0.9"/>
      <stop offset="0.7" stop-color="#F3EEFF" stop-opacity="0.68"/>
      <stop offset="1" stop-color="#F3EEFF" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="680" height="320" fill="url(#g7)"/>
  <circle cx="566" cy="126" r="102" fill="#FFF0F8" opacity="0.85"/>
  <path d="M0 266 Q185 228 375 260 T680 224 V320 H0 Z" fill="#C4B5FD" opacity="0.55"/>
  <path d="M320 320 Q490 206 680 242 V320 Z" fill="#EC7BB7" opacity="0.55"/>
  <circle cx="466" cy="84" r="14" fill="#FFB703" opacity="0.88"/>
  <circle cx="466" cy="84" r="8.5" fill="#FFE89E"/>
  <path d="M638 82 L642 70 L646 82 L658 86 L646 90 L642 102 L638 90 L626 86 Z" fill="#A50064" opacity="0.48"/>
  <rect width="435" height="320" fill="url(#leftRead7)"/>
</svg>''')

print('7 vivid Duolingo-style illustrated scenes generated!')
