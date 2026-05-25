'use client'

import useStopwatch from "@/components/useStopwatch";
import { useEffect, useMemo, useRef, useState } from "react";


type Stringified<T> = string;

export type Gate = {
    id: string;
    d: string;
    [key: string]: string
};

const GATE_INTERACTION_PROPS = {
    className: 'svg-hit',
    fill: 'none',
    stroke: 'transparent',
    pointerEvents: 'stroke',
    strokeWidth: '50',
    'data-hit': true
}



export default function GatesDriver({
    gates,
    selected,
    colors,
    handleGateClick,
    settings,
    lastGuess
}: {
    gates: Gate[],
    selected: Gate | null,
    colors: Record<string, string>,
    handleGateClick : (gateId: string) => any,
    settings: Record<string, any>,
    lastGuess: any | null
}) {

    return (
        <>
            <g id="original_gates_layer">
                {gates.map((gate, i) => {
                    return (
                        <path key={gate.id} {...gate} />
                    )
                })}
            </g>
            <g id="gates_interaction_layer">
                {gates.map((gate, i) => {

                    const color = colors[gate.id]

                    const isLast = settings.showLastIfWrong.value && gate.id == lastGuess.answer

                    const isFilled = settings.isProgressShown.value && (color != null && (color == '#40c91a' || color == '#e40e0e'))

                    return (
                        <path
                            key={gate.id}
                            {...gate}
                            {...GATE_INTERACTION_PROPS}
                            className={isLast ? 'gate-isLast' : isFilled ? 'gate-isFilled' : 'svg-hit'}
                            onClick={e => handleGateClick(gate.id)}
                            fill={isLast ? lastGuess.isCorrect ? '#40c91a' : 'yellow' : isFilled ? color : gate.fill}
                        />
                    )
                })}
            </g>
        </>
    )
}