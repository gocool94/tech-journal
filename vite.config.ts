import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (id.includes('node_modules/react-markdown') || id.includes('node_modules/remark') || id.includes('node_modules/micromark')) {
            return 'vendor-markdown';
          }
          if (id.includes('node_modules/react-router-dom') || id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/lucide-react')) {
            return 'vendor-motion';
          }
          if (id.includes('@uiw/react-codemirror') || id.includes('@codemirror/')) {
            return 'vendor-editor';
          }
          if (id.includes('src/data/importedDsaProblems.json') || id.includes('src/data/externalExtraBank.json')) {
            return 'data-dsa-bank';
          }
          if (id.includes('src/data/expandedCodeProblems.json')) {
            return 'data-expanded-code';
          }
          if (id.includes('src/data/expandedSqlProblems.json') || id.includes('src/data/expandedSqlFixtures.json')) {
            return 'data-expanded-sql';
          }
          if (id.includes('src/data/sqlProblems.json') || id.includes('src/data/pythonProblems.json')) {
            return 'data-practice-core';
          }
          if (id.includes('src/data/importedDesignBank.json') || id.includes('src/data/companyProblems.json')) {
            return 'data-company-bank';
          }
        },
      },
    },
  },
});
