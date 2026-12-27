import { identitySocialTypes, profile, type SocialLink } from '@data/data';

export function personId(siteOrigin: string): string {
  return `${siteOrigin}/${profile.personIdFragment}`;
}

export function websiteId(siteOrigin: string): string {
  return `${siteOrigin}/${profile.websiteIdFragment}`;
}

export function personRef(siteOrigin: string) {
  return {
    '@type': 'Person',
    '@id': personId(siteOrigin),
    name: profile.name,
    url: siteOrigin,
  };
}

export function isIdentitySocial(type: SocialLink['type']): boolean {
  return identitySocialTypes.includes(type);
}
