import { defaultContent } from './managed-content'
export const site = {
  ...defaultContent.site,
  origin: import.meta.env.VITE_SITE_URL?.replace(/\/$/, '') || '',
  contactEmail: defaultContent.site.contactEmail ?? import.meta.env.VITE_CONTACT_EMAIL ?? '',
  contactPhone: defaultContent.site.contactPhone ?? import.meta.env.VITE_CONTACT_PHONE ?? '',
  contactAddress: defaultContent.site.contactAddress ?? import.meta.env.VITE_CONTACT_ADDRESS ?? '',
  apiUrl: import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '',
}
export const navigation = site.navigation
