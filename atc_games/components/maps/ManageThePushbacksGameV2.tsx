'use client'

import { useEffect, useRef, useState } from 'react';
import { Button } from '../ui/button';
import { CircleCheck, CircleX, Pause } from 'lucide-react';
import { toast } from 'sonner';
import { InlineSvgProps } from './InlineSvg';
import useStopwatch from '../useStopwatch';


const INITIAL_SCOREBOARD = {
    correct: 0,
    incorrect: 0,
    completed: 0,
    remaining: 0,
    total: 0,
    averageTime: 0
}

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


export default function ManageThePushbacksGameV2({
    src,
    className,
    svgStyle
}: InlineSvgProps) {

    const Stopwatch = useStopwatch();

    const containerRef = useRef<HTMLDivElement>(null);
    const gamemode = {
        name: "Manage the pushbacks",
        value: 'manage_the_pushbacks'
    }
    const scrollRef = useRef<HTMLDivElement>(null)
    const [history, setHistory] = useState<{
        isCorrect: boolean,
        answer: string,
        guess: string,
        time_to_answer: number
    }[]>([]);

    const [svgMarkup, setSvgMarkup] = useState('');
    const [score, setScore] = useState(INITIAL_SCOREBOARD)
    const [settings, setSettings] = useState({
        showTaxilanes: false,
        showLabels: false
    });
    const [colors, setColors] = useState<any>({});
    const [selected, setSelected] = useState<string | null>(null);
    const [questionBank, setQuestionBank] = useState<string[]>([]);
    const [lastGuess, setLastGuess] = useState({
        guess: '',
        answer: '',
        analysis: {

            isLetterMatching: false,
            isSameEventOdd: false,
            isSameNumber: false,
            isSubGate: false
        }
    })

    useEffect(() => {
        if (!scrollRef.current) return

        scrollRef.current.scrollTo({
            left: scrollRef.current.scrollWidth,
            behavior: 'smooth'
        })
    }, [history])

    async function loadSvg() {
        const response = await fetch('/maps/ord_gates_labeled_2026_05_21.svg');
        let svg = await response.text();

        const styleString = styleObjectToString({
            width: "100%",
            height: "auto",
            maxHeight: "calc(100vh - 0rem)",
            display: "block",
            ...svgStyle
        });

        svg = svg.replace(
            "<svg",
            `<svg style="${styleString}"`,
        );


        const parser = new DOMParser();
        const doc = parser.parseFromString(
            svg,
            'image/svg+xml'
        );

        const svgEl = doc.querySelector("svg");
        if (!svgEl) return;

        // Hide labels
        const labels = doc.querySelector('#Labels');
        if (labels) {
            // toggle visibility
            labels.setAttribute(
                'visibility',
                'hidden'
            );
        }

        const taxilanes = doc.querySelector('#Taxilanes')
        if (taxilanes) {
            // toggle visibility
            taxilanes.setAttribute(
                'visibility',
                'hidden'
            );
        }

        const gatesGroup = doc.querySelector('#Gates');

        if (!gatesGroup) return;


        const theElements = Array.from(
            gatesGroup.querySelectorAll('path')
        );

        const createdHitAreas: SVGElement[] = [];

        theElements.forEach((path) => {
            const hit = path.cloneNode(true) as SVGPathElement;

            // remove visual fill so it doesn't cover original
            hit.setAttribute("fill", "none");

            // make invisible but interactive
            hit.setAttribute("stroke", "transparent");

            // BIG hit area expansion
            const originalStroke = Number(path.getAttribute("stroke-width")) || 1;
            hit.setAttribute("stroke-width", String(50));

            hit.setAttribute("pointer-events", "stroke");

            hit.setAttribute("data-hit", "true");
            hit.classList.add("svg-hit");

            svgEl.appendChild(hit);
        });

        const initialColorState: any = {}
        for (const el of theElements) {
            initialColorState[el.id] = '#3d3d3d'
        }

        const initialQuestionBank = theElements.map(x => x.id)

        const modifiedSvg = new XMLSerializer().serializeToString(doc);

        selectRandomGatePlane(modifiedSvg, initialColorState, initialQuestionBank)
        setColors(initialColorState)
        setQuestionBank(initialQuestionBank)
        setScore(prev => ({
            ...INITIAL_SCOREBOARD,
            remaining: theElements.length
        }))

        return () => {
            createdHitAreas.forEach((el) => el.remove());
        };


    }

    useEffect(() => {
        loadSvg();
    }, []);

    useEffect(() => {
        const container = containerRef.current;

        if (!container) return;

        const svg = container.querySelector('svg');

        if (!svg) return;

        function handleClick(e: Event) {

            if (!selected) {
                alert("No selected.")
                return;
            }

            const target = e.target as SVGElement;
            if (!target.id) {
                // alert("No target id")
                return;
            }


            const timeAtClick = Stopwatch.restart()


            console.log(target);

            let updatedQuestionBank = questionBank;
            let theLastGuess = {}
            const updatedColors = colors;

            // example
            if (target.matches('path')) {
                if (selected == target.id) {
                    updatedColors[selected] = '#25820c'
                    updatedQuestionBank = updatedQuestionBank.filter(x => x != selected)
                    setScore(prev => ({
                        ...prev,
                        correct: prev.correct + 1,
                        total: prev.total + 1,
                        remaining: prev.remaining - 1
                    }))
                    toast.success(`${selected} is correct!!!`, {
                        description: 'Keep up the good work',
                        className: 'bg-[#0ceb0c] text-white text-bold',
                        action: {
                            label: 'Close',
                            onClick: () => toast.dismiss()
                        },
                    })

                    setHistory(prev => {
                        const copy = [...prev];
                        copy.push({
                            id: crypto.randomUUID(),
                            isCorrect: true,
                            answer: selected,
                            guess: target.id,
                            time_to_answer: timeAtClick
                        })
                        return copy;
                    })
                }
                else {
                    const theGuess = target.id
                    updatedColors[selected] = '#850909'
                    setScore(prev => ({
                        ...prev,
                        incorrect: prev.incorrect + 1,
                        total: prev.total + 1,
                        remaining: prev.remaining - 1
                    }))

                    theLastGuess = {
                        guess: theGuess,
                        answer: selected,
                        // analysis: analyzeGuess(theGuess, selected)
                    }
                    setHistory(prev => {
                        const copy = [...prev];
                        copy.push({
                            id: crypto.randomUUID(),
                            isCorrect: false,
                            answer: selected,
                            guess: target.id,
                            time_to_answer: Number(timeAtClick.toFixed(3))
                        })
                        return copy;
                    })
                    // setLastGuess(theLastGuess)
                    // setIsIncorrectOpen(true)
                }
            }

            setColors(updatedColors)
            selectRandomGatePlane(svgMarkup, colors, updatedQuestionBank, theLastGuess)
        }

        svg.addEventListener('click', handleClick);

        return () => {
            svg.removeEventListener('click', handleClick);
        };
    }, [svgMarkup, selected, questionBank]);

    const drawPlaneColors = (theElements: SVGPathElement[], theColors: Record<string, string>) => {

        theElements.forEach((plane) => {
            plane.setAttribute('fill', theColors[plane.id]);
        });

    }

    const selectRandomGatePlane = (theVector: string, theColors: Record<string, string>, theQuestionBank: string[], theLastGuess?: any) => {


        const parser = new DOMParser();
        const doc = parser.parseFromString(
            theVector,
            'image/svg+xml'
        );

        const gatesGroup = doc.querySelector('#Gates');

        if (!gatesGroup) return;

        const theElements = Array.from(
            gatesGroup.querySelectorAll('path')
        );

        if (theElements.length === 0) return;


        drawPlaneColors(theElements, theColors)

        if (theLastGuess) {
            const lastGuessElement = theElements.find(x => x.id == theLastGuess.answer)
            if (lastGuessElement) {
                lastGuessElement.setAttribute('fill', 'yellow');
            }
        }

        const questionDomain = theElements.filter(x => theQuestionBank.some(y => y === x.id) && (theLastGuess ? x != theLastGuess.answer : true))

        // Pick random path
        const randomElement = questionDomain[
            Math.floor(Math.random() * questionDomain.length)
        ];

        if (!randomElement) {
            return;
        }

        setSelected(randomElement.id)
        setQuestionBank(theQuestionBank)

        console.log(randomElement)

        // Change fill color
        if (gamemode.name == 'Type the Gate') {
            randomElement.setAttribute('fill', 'yellow');
        }
        stop()

        // Convert SVG document back to string
        setSvgMarkup(doc.documentElement.outerHTML);
    }

    const toggleVisualAid = (isLabelsOn: boolean, id: string) => {

        const copyOfSvg = svgMarkup
        const parser = new DOMParser();
        const doc = parser.parseFromString(
            copyOfSvg,
            'image/svg+xml'
        );

        const labels = doc.querySelector(id);

        if (labels) {
            // toggle visibility
            labels.setAttribute(
                'visibility',
                isLabelsOn ? 'visible' : 'hidden'
            );
        }

        setSvgMarkup(doc.documentElement.outerHTML)
    }


    return (
        <div className="relative flex flex-col w-[100vw] h-[100vh]">

            <div className="flex w-60 h-40 fixed top-10 right-0 bg-[#1d1d1d] text-white items-center justify-center">
                <p className='text-8xl'>{selected}</p>
            </div>


            <div className="flex gap-4 items-center justify-between px-4 fixed shadow-sm w-full h-12 bg-[#1d1d1d]">
                <div className="flex gap-2 items-center w-[80%] max-w-[28rem] ">
                    <Button variant={`outline`} onClick={(e) => { Stopwatch.pause() }}><Pause /></Button>
                    {/* <p>{Number(Stopwatch.time / 1000).toFixed(3)}</p> */}
                    <div ref={scrollRef} className="flex gap-1 overflow-x-scroll">
                        {history.map((answer, i) => {

                            if (answer.isCorrect) {
                                return (
                                    <Button key={`${answer.answer}_${answer.id}_right`} className={'bg-[green] text-white text-xs'}><CircleCheck />{(answer.time_to_answer / 1000).toFixed(3)}</Button>
                                )
                            }

                            return (
                                <Button key={`${answer.answer}_${answer.id}`}  className={'bg-[red] text-white text-xs'}><CircleX />{(answer.time_to_answer / 1000).toFixed(3)}</Button>
                            )
                        })}
                    </div>
                </div>
                {score && (
                    <div className="flex items-center justify-end gap-4 w-[30%]">
                        <p>{score.correct} for {score.total} {score.total == 0 ? "0" : Number(score.correct / score.total * 100).toFixed(2)}%</p>
                        <Button className={'bg-white text-black hover:bg-[lightgrey]'} onClick={e => {
                            loadSvg()
                        }}>Restart</Button>
                    </div>
                )}

            </div>

            <div
                ref={containerRef}
                className={className}
                style={{
                    marginTop: "2rem"
                }}
                dangerouslySetInnerHTML={{
                    __html: svgMarkup
                }}
            />


            <div className="hidden flex fixed items-center justify-between px-16 shadow-sm w-full h-12 bg-[#1d1d1d] bottom-0">
                {/* {svgMarkup && (
                        <Button variant={'ghost'} onClick={e => {
                            selectRandomGatePlane(svgMarkup, colors, questionBank)
                        }}>Choose new plane.</Button>
                    )} */}
                <div className="flex items-center gap-4">

                    <p>Question Bank: {questionBank.length}</p>

                    {/* <div className="flex gap-0">
                            <Button onClick={start}><Play />Start</Button>
                            <Button onClick={pause}><Pause />Pause</Button>
                            <Button onClick={reset}><ListRestart />Reset</Button>
                        </div> */}
                </div>
                {/* <p>Selected: {selected ? JSON.stringify(selected) : 'null'}</p> */}
            </div>

        </div >
    );


}