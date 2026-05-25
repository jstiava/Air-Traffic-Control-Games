'use server'
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import GatesDriver from './GatesDriver';
import PushbackGameController from './PushbackGameController';
import PushbackGame from './PushbackGame';

function styleObjectToString(style: React.CSSProperties) {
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

const HTML_TAGS = new Set([
    'path',
    'g',
    'text',
    'circle',
    'rect',
    'polygon',
    'polyline',
    'line',
    'ellipse',
    'stroke-width',
    'stroke',
    'fill'
]);



export default async function ManageThePushbacks() {

    const response = await fetch('http://localhost:3000/maps/ord_gates_labeled_2026_05_21.svg');
    let svg = await response.text();

    const styleString = styleObjectToString({
        width: "100%",
        height: "auto",
        maxHeight: "calc(100vh - 0rem)",
        display: "block"
    });

    svg = svg.replace(
        "<svg",
        `<svg style="${styleString}"`,
    );

    const parser = new DOMParser()

    const doc = parser.parseFromString(
        svg,
        'image/svg+xml'
    );

    const svgEl = doc.getElementsByTagName("svg")[0];
    if (!svgEl) return;



    const taxilanes = doc.getElementById('Taxilanes')
    if (taxilanes) {
        taxilanes.setAttribute('visibility', 'hidden');
    }

    // Others ready to ship
    const other = doc.getElementById('Other');
    if (!other) return;
    const theOthers = Array.from(
        other.getElementsByTagName('path')
    );
    const theOthersReadyToShipToClient = theOthers.map((gate: any) => ({
        tag: gate.tagName,
        unique_id: crypto.randomUUID(),
        id: gate.getAttribute('id'),
        d: gate.getAttribute('d'),
        fill: "#3d3d3d"
    }))
    other.parentNode?.removeChild(other);

    // Labels ready to ship
    const labels = doc.getElementById('Labels');
    if (!labels) return;
    const theLabels = Array.from(
        labels.getElementsByTagName('path')
    );
    const theLabelsReadyToShipToClient = theLabels.map((gate: any) => {
        const attrs: Record<string, string> = {};
        const attributes = gate.attributes;

        for (let i = 0; i < attributes.length; i++) {
            const attr = attributes.item(i);

            if (!attr) continue;

            let name = attr.name;

            if (name === 'stroke-width') {
                name = 'strokeWidth';
            }

            attrs[name] = attr.value;
        }

        return {
            unique_id: crypto.randomUUID(),
            id: gate.getAttribute('id'),
            visibility: 'visible',
            ...attrs
        }
    })
    labels.parentNode?.removeChild(labels);

    // Gates ready to ship
    const gatesGroup = doc.getElementById('Gates');
    if (!gatesGroup) return;
    const theGates = Array.from(
        gatesGroup.getElementsByTagName('path')
    );
    const theGatesReadyToShipToClient = theGates.map((gate: any) => ({
        id: gate.getAttribute('id'),
        d: gate.getAttribute('d'),
        visibility: 'visible',
        fill: "#3d3d3d",
    }))
    gatesGroup.parentNode?.removeChild(gatesGroup);


    const modifiedSvg = new XMLSerializer().serializeToString(doc);



    return (
        <div className="relative flex items-center justify-center flex-col w-[100vw] h-[100vh]">
            <PushbackGame
                addToSvg={(
                    <g id="Obstructions">
                        {theOthersReadyToShipToClient.map((x, i) => (
                            <x.tag key={x.unique_id} {...x} />
                        ))}
                    </g>
                )}
                labels={(
                    <g id="Labels">
                        {theLabelsReadyToShipToClient.map((x, i) => (
                            <path key={x.unique_id} {...x} />
                        ))}
                    </g>
                )}
                theGatesStringified={JSON.stringify(theGatesReadyToShipToClient)}
            />
        </div>
    )
}