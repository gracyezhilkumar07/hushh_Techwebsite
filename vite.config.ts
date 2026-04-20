import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import { readFileSync } from 'fs'
import { execSync } from 'child_process'

// Read version from package.json at build time
const pkg = JSON.parse(readFileSync('./package.json', 'utf-8'))

// Capture git commit hash at build time for deployment verification
let gitCommitHash = 'unknown'
try {
  gitCommitHash = execSync('git rev-parse --short HEAD').toString().trim()
} catch {
  gitCommitHash = 'unknown'
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_TIMESTAMP__: JSON.stringify(new Date().toISOString()),
    __GIT_COMMIT__: JSON.stringify(gitCommitHash),
  },
  plugins: [
    react(),
    mdx({
      // ensure MDX compiles to React JSX
      jsxImportSource: 'react',
      providerImportSource: '@mdx-js/react',
      remarkPlugins: [remarkFrontmatter, remarkGfm],
      rehypePlugins: [rehypeSlug],
      // optional: treat .md files as MDX too
      // format: 'detect'
    }),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2017',
    // PERF-3 FIX: Lowered from 5000 (which masked bloat). Code splitting (React.lazy) keeps chunks small.
    chunkSizeWarningLimit: 1000,
    // Security: Strip ALL console statements in production builds
    // Prevents exposure of tokens, financial data, and internal logs
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,     // Remove console.log, warn, error, etc.
        drop_debugger: true,    // Remove debugger statements
        pure_funcs: ['console.log', 'console.warn', 'console.info', 'console.debug'],
      },
      format: {
        comments: false,        // Remove all comments from output
      },
    },
    // PERF-3 FIX: Split large vendor dependencies into separate cacheable chunks
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-ui': ['@chakra-ui/react', '@emotion/react', '@emotion/styled', 'framer-motion'],
          'vendor-charts': ['recharts'],
          'vendor-forms': ['react-hook-form', 'react-select', 'react-phone-input-2'],
          'vendor-i18n': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
        },
      },
    },
  },
  server: {
    proxy: {
      // Forward API calls to the serverless host in dev (vercel dev runs on 3000 by default)
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.mdx'],
  },
})
