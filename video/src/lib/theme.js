export const W = 1920;
export const H = 1080;

export const C = {
  pink: '#EC2F95', // MoMo primary (sampled from the app)
  pinkDeep: '#C2187A',
  magenta: '#A50064', // logo colour
  ink: '#1D1D26',
  inkSoft: '#5B5B6B',
  own: '#26262E', // my own chat bubbles (pink is kept for MoMo)
  friend: '#FFFFFF',
  lilac: '#ECE9F5',
  line: '#E7E5EE',
  heart: '#FF3B5C',
  green: '#18A957',
  yellow: '#FFE56B',
};

// The phone screen is drawn in CSS px (393 × 852, the size the prototype was captured at).
export const PHONE = { w: 393, h: 852, r: 55, k: 1.18 };

// Camera: "phone point (px, py) sits at screen point (sx, sy), with the phone drawn k times its CSS size".
export const WIDE = { px: PHONE.w / 2, py: PHONE.h / 2, k: PHONE.k, sx: W / 2, sy: H / 2, ry: 0, rx: 0, rz: 0 };
export const PX = 1180; // where the phone sits during the product part (copy goes on the left)
export const WIDE_P = { ...WIDE, sx: PX, ry: -7, rx: 1.5 };

// The "world" is the 1920 × 1080 stage with the phone in the middle at PHONE.k. Turn a camera into its transform.
export const worldTransform = (cam) => {
  const z = cam.k / PHONE.k;
  const wx = W / 2 + (cam.px - PHONE.w / 2) * PHONE.k;
  const wy = H / 2 + (cam.py - PHONE.h / 2) * PHONE.k;
  return { z, tx: cam.sx - wx * z, ty: cam.sy - wy * z };
};

// where a phone point lands on screen for a camera
export const toScreen = (cam, x, y) => ({ x: cam.sx + (x - cam.px) * cam.k, y: cam.sy + (y - cam.py) * cam.k });
