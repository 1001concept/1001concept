import { NextResponse } from 'next/server';

// Trả Markdown cho agent gửi "Accept: text/markdown" ở các trang nội dung.
export function middleware(request) {
  const accept = request.headers.get('accept') || '';
  if (accept.includes('text/markdown')) {
    const url = request.nextUrl.clone();
    url.searchParams.set('path', request.nextUrl.pathname);
    url.pathname = '/md';
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/', '/(vi|en)', '/(vi|en)/((?!_next).*)'] };
