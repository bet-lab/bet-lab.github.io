// The address's query as the browser has it, for what reads it outside a component (the People pages'
// picture frame, people/pic/which.ts). The pages are written out ahead of time without a query, so it is
// empty until the site's frame (Shell) has come alive and copies the address's query in, and it follows
// the address from then on.
export const asked = $state({ search: '' });
