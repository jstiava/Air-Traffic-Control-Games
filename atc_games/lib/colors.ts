function lerp(a: number, b: number, t: number) {
    return a + (b - a) * t;
}

function hexToRgb(hex: string) {
    const clean = hex.replace('#', '');

    return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16)
    };
}

function rgbToHex(r: number, g: number, b: number) {
    return (
        '#' +
        [r, g, b]
            .map(v =>
                Math.round(v)
                    .toString(16)
                    .padStart(2, '0')
            )
            .join('')
    );
}

export function interpolateColor(
    value: number,
    colorA: string,
    colorB: string,
    colorC: string
) {
    const a = hexToRgb(colorA);
    const b = hexToRgb(colorB);
    const c = hexToRgb(colorC);

    let start;
    let end;
    let t;

    if (value <= 0.5) {
        start = a;
        end = b;
        t = value / 0.5;
    } else {
        start = b;
        end = c;
        t = (value - 0.5) / 0.5;
    }

    return rgbToHex(
        lerp(start.r, end.r, t),
        lerp(start.g, end.g, t),
        lerp(start.b, end.b, t)
    );
}