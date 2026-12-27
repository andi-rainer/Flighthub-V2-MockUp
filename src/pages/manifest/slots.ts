import type { Jumper } from '../../data'

/** Places taken on a load: a tandem pair takes 2. Who did not show up pays the place, but it may be filled again. */
export const slots = (js: Jumper[]) => js.reduce((n, j) => n + (j.noShow ? 0 : j.kind === 'tandem' ? 2 : 1), 0)
