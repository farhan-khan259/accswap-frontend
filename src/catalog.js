export const collections = {
  monetized: {
    label: 'Monetized',
    filters: { monetization: 'monetized' },
    summary: 'Find channels whose sellers report active monetization.',
  },
  gaming: { label: 'Gaming', filters: { category: 'Gaming' } },
  finance: { label: 'Finance', filters: { category: 'Finance' } },
  tech: { label: 'Technology', filters: { category: 'Technology' } },
  entertainment: {
    label: 'Entertainment',
    filters: { category: 'Entertainment' },
  },
  education: { label: 'Education', filters: { category: 'Education' } },
  music: { label: 'Music', filters: { category: 'Music' } },
  'aged-channels': {
    label: 'Aged',
    filters: { minAge: '12' },
    summary: 'Find channels with a reported age of twelve months or more.',
  },
  'verified-badge': {
    label: 'Verified seller',
    filters: { verifiedOnly: '1' },
    summary: 'Browse channels listed by identity-verified sellers.',
  },
}
