// The one outline everything is drawn with.
export const INK = '#2a1a38';
export const S = `stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
export const shape = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${S} ${extra}/>`;
export const line = (d, colour = INK, w = 5) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
