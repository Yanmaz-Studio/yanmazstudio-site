// Derleme: README.md
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const burasi = fileURLToPath(new URL('.', import.meta.url));
export default {
  root: burasi,
  logLevel: 'warn',
  publicDir: false,
  build: { outDir: resolve(burasi, '../../assets/js'), emptyOutDir: false, target: 'es2022', minify: true, rolldownOptions: { output: { minify: true } }, lib: { entry: resolve(burasi, 'gezegen.js'), formats: ['es'], fileName: () => 'gezegen3d.js' } },
};
