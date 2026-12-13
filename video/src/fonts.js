// Fonts are bundled (no network needed at render time). Vietnamese subsets included.
import { continueRender, delayRender } from 'remotion';
import '@fontsource/inter/vietnamese-400.css';
import '@fontsource/inter/vietnamese-500.css';
import '@fontsource/inter/vietnamese-600.css';
import '@fontsource/inter/vietnamese-700.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-ext-500.css';
import '@fontsource/inter/latin-ext-600.css';
import '@fontsource/inter/latin-ext-700.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/vietnamese-800.css';
import '@fontsource/be-vietnam-pro/vietnamese-900.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import '@fontsource/be-vietnam-pro/latin-800.css';
import '@fontsource/be-vietnam-pro/latin-900.css';
import '@fontsource/be-vietnam-pro/latin-ext-500.css';
import '@fontsource/be-vietnam-pro/latin-ext-700.css';
import '@fontsource/be-vietnam-pro/latin-ext-800.css';
import '@fontsource/be-vietnam-pro/latin-ext-900.css';
import '@fontsource/dancing-script/vietnamese-700.css';
import '@fontsource/dancing-script/latin-700.css';
import '@fontsource/dancing-script/latin-ext-700.css';

export const UI = '"Inter", system-ui, sans-serif';
export const DISPLAY = '"Be Vietnam Pro", "Inter", sans-serif';
export const SCRIPT = '"Dancing Script", cursive';

// Hold the render until every face we use is really loaded (unicode-range fonts load lazily).
const SAMPLE = 'Quỹ MoMo: Tiền nào việc nấy. Bắt đầu nhanh, tự động góp, ưỡ ặ ẫ ỡ ữ đ ABC abc 123';
const FACES = [
  ...[400, 500, 600, 700].map((w) => `${w} 20px "Inter"`),
  ...[500, 700, 800, 900].map((w) => `${w} 20px "Be Vietnam Pro"`),
  '700 20px "Dancing Script"',
];
const handle = delayRender('Loading fonts');
Promise.all(FACES.map((f) => document.fonts.load(f, SAMPLE)))
  .then(() => document.fonts.ready)
  .then(() => continueRender(handle))
  .catch((err) => { console.error('Font loading failed', err); continueRender(handle); });
