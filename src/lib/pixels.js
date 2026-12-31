// Brightness the way screens and contrast rules measure it, 0 to 1.
const LIN = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
const light = (d, i) => .2126 * LIN[d[i]] + .7152 * LIN[d[i + 1]] + .0722 * LIN[d[i + 2]];
