import { CopyButton } from './copy.button';
import { siteText } from './site.text';

import band from './band.module.css';

/** The command that installs a package, and the button that copies it. */
export const InstallLine = ({ name }: { name: string }): Node => {
  const command = `npm i @reely/${name}`;
  return (
    <div className={band.installBox}>
      <code className={`${band.install} wraps`}>{command}</code>
      <CopyButton text={() => command} label={() => siteText().copy.command} />
    </div>
  );
};
