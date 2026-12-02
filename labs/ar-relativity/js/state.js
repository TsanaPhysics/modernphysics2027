/**
 * Physical Constants & Global Application State
 * Reference: ตำรา "ควอนตัมฟิสิกส์เบื้องต้นและสัมพัทธภาพพิเศษ" — ผศ.ดร.ชีวะ ทัศนา
 */
const H_PLANCK = 6.62607015e-34; // J*s
const C_LIGHT = 299792458; // m/s
const E_CHARGE = 1.602176634e-19; // C
const M_ELECTRON = 9.1093837e-31; // kg
const HC_EV_NM = 1239.841984; // hc in eV*nm
const LAMBDA_COMPTON_NM = 0.00242631; // nm (2.426 pm)

const METALS_DATA = {
  Na: { name: 'โซเดียม (Na)', phi: 2.46, color: 0xfacc15 },
  Al: { name: 'อลูมิเนียม (Al)', phi: 4.08, color: 0x94a3b8 },
  Pb: { name: 'ตะกั่ว (Pb)', phi: 4.14, color: 0x64748b },
  Zn: { name: 'สังกะสี (Zn)', phi: 4.31, color: 0x60a5fa },
  Fe: { name: 'เหล็ก (Fe)', phi: 4.50, color: 0x78716c },
  Cu: { name: 'ทองแดง (Cu)', phi: 4.70, color: 0xf97316 },
  Ag: { name: 'เงิน (Ag)', phi: 4.73, color: 0xe2e8f0 },
  Pt: { name: 'แพทินัม (Pt)', phi: 6.35, color: 0xcbd5e1 }
};

const appState = {
  station: 'photoelectric',
  paused: false,
  audioEnabled: true,
  meterMode: 'digital', // 'digital' | 'analog'
  scopeMode: 1,
  simTime: 0,

  // AR MediaPipe State
  arCameraActive: false,
  simHandActive: false,
  handDetected: false,
  isPinching: false,
  isFist: false,
  handPos: { x: 0.5, y: 0.5 },
  pinchCooldown: 0,

  // Station 1: Photoelectric Effect
  pe: {
    metal: 'Na',
    phi: 2.46,
    wavelength: 300,
    intensity: 60,
    voltage: 0.50
  },

  // Station 2: Compton Scattering
  compton: {
    lambda0: 0.100,
    theta: 90,
    pulseTime: 0
  },

  // Station 3: Electron Diffraction & Double Slit
  diff: {
    submode: 'davisson',
    voltage: 54,
    angle: 50,
    hits: []
  },

  // Station 4: 3D Quantum Box & Barrier Tunneling
  qw: {
    submode: 'box3d',
    nx: 2, ny: 1, nz: 1,
    energy: 2.0, u0: 4.0, width: 0.10
  },

  // Station 5: Special Relativity (Full Comprehensive System)
  rel: {
    submode: 'contraction', // 'contraction' | 'michelson' | 'velocity' | 'massenergy'
    beta: 0.80,             // u/c
    L0: 10.0,               // Rest length (m)
    etherHypothesis: false,
    tableAngle: 0,          // Michelson table angle
    missileBetaPrime: 0.60, // Relative missile speed
    particleType: 'proton', // 'proton' (938 MeV) | 'electron' (0.511 MeV)
    photonY: 0,
    photonDir: 1
  },

  logEntries: []
};

// Euclidean GCD utility for exact fractions
function gcd(a, b) {
  a = Math.round(Math.abs(a));
  b = Math.round(Math.abs(b));
  while (b > 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}
