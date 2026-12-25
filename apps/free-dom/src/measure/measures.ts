import { bundles as measuredBundles, packages as measuredPackages } from 'virtual:measures';

import { locale } from '../i18n/locale';

import type { SitePackage } from '../site/site.packages';
import type { DommyBundle } from './measure.cases';
import type { PackageFacts } from './measure.plugin';

/** What the build measured of each package the site shows. */
export const packages: Readonly<Record<SitePackage, PackageFacts>> = measuredPackages;

const bundles: Readonly<Record<DommyBundle, number>> = measuredBundles;

/** A size in kilobytes as the site prints it, in its language: `1.7 kB`, `1,7 КБ`. */
export const kB = (bytes: number): string => {
  const size = (bytes / 1000).toFixed(1);
  return locale.value === 'ru' ? `${size.replace('.', ',')} КБ` : `${size} kB`;
};

/**
 * What the site says dommy weighs: minified and gzipped, bundled with esbuild from the package
 * built in the repo, when the site is built. Speed is not quoted: the docs time it in the reader's browser.
 */
export const measured = {
  get signalsOnly(): string {
    return kB(bundles.signalsOnly);
  },
  get jsxApp(): string {
    return kB(bundles.jsxApp);
  },
  get wholePackage(): string {
    return kB(packages.dommy.gzipBytes);
  },
};
