'use client';

import { useEffect } from 'react';

// Đăng ký công cụ WebMCP để agent trong trình duyệt gọi được (navigator.modelContext).
export default function WebMcp({ lang, site }) {
  useEffect(() => {
    const mc = typeof navigator !== 'undefined' ? navigator.modelContext : null;
    if (!mc?.registerTool) return;
    const text = (t) => ({ content: [{ type: 'text', text: t }] });
    const tools = [
      {
        name: 'get_contact_info',
        description: 'Get the studio phone, Zalo, email, address and opening hours.',
        inputSchema: { type: 'object', properties: {} },
        annotations: { readOnlyHint: true },
        execute: async () => text(JSON.stringify(site.contact)),
      },
      {
        name: 'open_page',
        description: 'Navigate to a page of the website.',
        inputSchema: {
          type: 'object',
          properties: { page: { type: 'string', enum: ['', 'projects', 'services', 'services/rendering', 'process', 'about', 'journal', 'contact', 'terms'], description: 'Page path, empty for home' } },
          required: ['page'],
        },
        execute: async ({ page }) => {
          window.location.assign(`/${lang}${page ? `/${page}` : ''}`);
          return text(`Navigating to /${lang}/${page}`);
        },
      },
      {
        name: 'get_site_summary',
        description: 'Fetch a Markdown summary of the whole website (services, process, projects, contact).',
        inputSchema: { type: 'object', properties: {} },
        annotations: { readOnlyHint: true },
        execute: async () => text(await (await fetch('/md')).text()),
      },
    ];
    const regs = [];
    for (const t of tools) {
      try {
        regs.push(mc.registerTool(t));
      } catch {}
    }
    return () => regs.forEach((r) => r?.unregister?.());
  }, [lang, site]);
  return null;
}
