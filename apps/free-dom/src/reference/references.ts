import { references as generated } from 'virtual:reference';

import type { SitePackage } from '../site/site.packages';
import type { ReferenceEntry } from './reference.generator';

/** What each package the site shows exports, as the build read it from its published types. */
export const references: Readonly<Record<SitePackage, readonly ReferenceEntry[]>> = generated;
