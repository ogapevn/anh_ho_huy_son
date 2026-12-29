import site from './managed/site.json' with { type: 'json' }
import catalog from './managed/catalog.json' with { type: 'json' }
import hero from './managed/hero.json' with { type: 'json' }
import copy from './managed/copy.json' with { type: 'json' }
import seo from './managed/seo.json' with { type: 'json' }
import settings from './managed/settings.json' with { type: 'json' }
import media from './managed/media.json' with { type: 'json' }
import appearance from './managed/appearance.json' with { type: 'json' }
import { contentSchema } from './managed-schema'
export const defaultContent = contentSchema.parse({
  schemaVersion: 1,
  appearance,
  site,
  catalog,
  hero,
  copy,
  seo,
  settings,
  media,
})
