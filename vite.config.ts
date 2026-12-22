import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { fetchBlogPosts } from './scripts/blog/fetchBlogPosts';

export default defineConfig(async ({ isPreview }) => {
  // Deploys set BLOG_POSTS_REQUIRED so a Blogger outage keeps the previous site up.
  const blogPosts = isPreview
    ? []
    : await fetchBlogPosts({ required: process.env.BLOG_POSTS_REQUIRED === 'true' });

  return {
    define: {
      __BLOG_POSTS__: JSON.stringify(blogPosts),
    },
    plugins: [
      tanstackRouter({
        target: 'react',
        autoCodeSplitting: true,
        routesDirectory: './src/routes',
        generatedRouteTree: './src/generated/routeTree.gen.ts',
      }),
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
      },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
  };
});
