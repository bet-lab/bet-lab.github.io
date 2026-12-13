// The lab's mail address, kept out of the page source as one piece. Harvesters read pages and
// scripts for anything shaped like an address; here the two halves are stored back to front and
// joined only where they are used, so no script holds the address, and a page that shows it with
// Mail.svelte has none in its prerendered HTML either.
const halves = ['iohc.nujnow', 'rk.ca.unj'] as const;
const turn = (s: string) => [...s].reverse().join('');

/** the part before the @ */
export const mailUser = (): string => turn(halves[0]);
/** the part after the @ */
export const mailHost = (): string => turn(halves[1]);
/** the whole address, for code that needs it as a value (a page that shows it uses Mail.svelte) */
export const mailAddress = (): string => `${mailUser()}@${mailHost()}`;
