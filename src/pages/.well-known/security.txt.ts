import type { APIRoute } from 'astro';
import { profile } from '@data/data';
import { siteOrigin } from '@lib/collections';

const ttlDays = import.meta.env.PUBLIC_SECURITY_TXT_TTL_DAYS as number;

// RFC 9116 security.txt: where to report a vulnerability in this site.
export const GET: APIRoute = ({ site }) => {
  const origin = siteOrigin(site);
  const expires = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

  const securityTxt = `Contact: mailto:${profile.email}
Expires: ${expires.toISOString()}
Preferred-Languages: en
Canonical: ${origin}/.well-known/security.txt
`;

  return new Response(securityTxt, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
