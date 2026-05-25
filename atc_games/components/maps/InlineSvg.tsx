'use server'

// app/components/InlineSvg.tsx
export type InlineSvgProps = {
    src: string;
    className?: string;
    svgStyle?: any
};

export async function styleObjectToString(style: React.CSSProperties) {
    return Object.entries(style)
        .map(([key, value]) => {
            const kebab = key.replace(
                /[A-Z]/g,
                (m) => `-${m.toLowerCase()}`
            );

            return `${kebab}:${value}`;
        })
        .join(";");
}

export default async function InlineSvg({
    src,
    className,
    svgStyle
}: InlineSvgProps) {
    // Fetch from the public folder
    const response = await fetch(
        `${src}`,
        {
            cache: "force-cache"
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to load SVG: ${src}`);
    }

    let svg = await response.text();

    const styleString = styleObjectToString({
        width: "100%",
        height: "auto",
        display: "block",
        ...svgStyle
    });

    svg = svg.replace(
        "<svg",
        `<svg style="${styleString}"`,
    );

    return (
        <div
            className={className}
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    );
}