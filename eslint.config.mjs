// import js from '@eslint/js';
// import globals from 'globals';
// import { defineConfig } from 'eslint/config';

// export default defineConfig([
//   {
//     files: ['**/*.{js,mjs,cjs}'],
//     plugins: { js },
//     extends: ['js/recommended'],
//     languageOptions: { globals: globals.browser }
//   },
//   { files: ['**/*.js'], languageOptions: { sourceType: 'commonjs' } }
// ]);
import js from '@eslint/js';
import globals from 'globals';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  {
    files: ['**/*.{js,mjs,cjs}'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: {
      globals: {
        ...globals.node, // ✅ Thêm node globals
        ...globals.browser // (optional) Nếu vẫn muốn dùng cả browser
      }
    }
  },
  { files: ['**/*.js'], languageOptions: { sourceType: 'commonjs' } }
]);
