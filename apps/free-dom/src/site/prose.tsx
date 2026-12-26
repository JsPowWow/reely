import { Keyed } from '@reely/dommy';

/** Text with what it puts in backticks set as code. */
export const prose = (text: string): (string | Node)[] =>
  text.split('`').map((part, index) => (index % 2 === 0 ? part : <code>{part}</code>));

/** `prose` of a text that changes, such as one that follows the language. */
export const Prose = ({ text }: { text: () => string }): Node => (
  <Keyed value={text}>{(said) => <>{prose(said)}</>}</Keyed>
);
