/**
 * Centralized white-label store configuration.
 * Edit this file to rebrand RTX Shop for a new storefront or buyer.
 */
export const STORE_CONFIG = {
  name: 'RTX Shop',
  shortName: 'RTX',
  tagline: 'Hardware, Periféricos & PCs Gamer de Alta Performance',
  currency: 'BRL',
  locale: 'pt-BR',
  contactEmail: 'contato@rtxshop.com.br',
  supportPhone: '+55 (15) 99631-8363',
  shipping: {
    freeShippingThreshold: 499.9,
    flatRate: 29.9,
  },
  payment: {
    provider: 'mercadopago',
    pixDiscountPercent: 5,
  },
};
