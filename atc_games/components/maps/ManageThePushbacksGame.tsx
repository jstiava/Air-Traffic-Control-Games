'use client'

import { useEffect, useRef, useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ListRestart, Pause, Play, X } from 'lucide-react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Switch } from '../ui/switch';

export type InlineSvgProps = {
    src: string;
    className?: string;
    svgStyle?: any
};

function format(ms: number) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10);

    return `${minutes.toString().padStart(2, '0')}:${seconds
        .toString()
        .padStart(2, '0')}.${milliseconds
            .toString()
            .padStart(2, '0')}`;
}


const GAMEMODES = [
    {
        name: "Manage the pushbacks",
        value: 'manage_the_pushbacks'
    },
    {
        name: "Type the gate",
        value: 'type_the_gate',
    },
    {
        name: "Mark the alley",
        value: 'mark_the_alley'
    }
]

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


const regex = /^([A-Z])(\d+)([A-Z]?)$/;

function parseGate(code: string) {
    const match = code.match(regex);

    if (!match) return null;

    const [, letter, number, suffix] = match;

    return {
        letter,
        number: Number(number),
        suffix: suffix || null
    };
}

function sameParity(a: number, b: number): boolean {
    return a % 2 === b % 2;
}


const CorrectStar = () => {
    return (
        <svg width="61" height="58" viewBox="0 0 61 58" stroke='white' strokeWidth={0} fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M30.4338 0L37.6183 22.1115H60.8676L42.0585 35.7771L49.243 57.8885L30.4338 44.2229L11.6247 57.8885L18.8092 35.7771L2.86102e-05 22.1115H23.2494L30.4338 0Z" fill="#41db18" />
        </svg>

    )
}


const IncorrectStar = () => {
    return (
        <svg width="61" height="58" viewBox="0 0 61 58" stroke='white' strokeWidth={2} fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M30.4338 0L37.6183 22.1115H60.8676L42.0585 35.7771L49.243 57.8885L30.4338 44.2229L11.6247 57.8885L18.8092 35.7771L2.86102e-05 22.1115H23.2494L30.4338 0Z" fill="#D9D9D900" />
        </svg>

    )
}

const initialScoreboard = {
    correct: 0,
    incorrect: 0,
    completed: 0,
    remaining: 0,
    total: 0,
    averageTime: 0
}


export default function ManageThePushbacksGame({
    src,
    className,
    svgStyle
}: InlineSvgProps) {

    const containerRef = useRef<HTMLDivElement>(null);
    const gamemode = {
        name: "Manage the pushbacks",
        value: 'manage_the_pushbacks'
    }
    const [score, setScore] = useState(initialScoreboard)
    const [settings, setSettings] = useState({
        showTaxilanes: false,
        showLabels: false
    });
    const [showCheck, setShowCheck] = useState(false);

    const [time, setTime] = useState(0); // milliseconds
    const [running, setRunning] = useState(false);

    const [isIncorrectOpen, setIsIncorrectOpen] = useState(false);

    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const [svgMarkup, setSvgMarkup] = useState('');
    const [guess, setGuess] = useState("");
    const [selected, setSelected] = useState<string | null>(null);
    const [colors, setColors] = useState<any>({});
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
                        analysis: analyzeGuess(theGuess, selected)
                    }
                    setLastGuess(theLastGuess)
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
    }, [svgMarkup, gamemode, selected, questionBank]);




    async function loadSvg() {
        const response = await fetch('/maps/ord_gates_labeled_2026_05_21.svg');
        let svg = await response.text();

        const styleString = styleObjectToString({
            width: "100%",
            height: "auto",
            maxHeight: "calc(100vh - 2rem)",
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
        const labels = doc.querySelector('#labels');
        if (labels) {
            // toggle visibility
            labels.setAttribute(
                'visibility',
                settings.showLabels ? 'visible' : 'hidden'
            );
        }

        const taxilanes = doc.querySelector('#Taxilanes')
        if (taxilanes) {
            // toggle visibility
            taxilanes.setAttribute(
                'visibility',
                settings.showTaxilanes ? 'visible' : 'hidden'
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
            ...initialScoreboard,
            remaining: theElements.length
        }))

        return () => {
            createdHitAreas.forEach((el) => el.remove());
        };


    }

    useEffect(() => {
        loadSvg();
    }, []);

    const analyzeGuess = (theGuess: string, theSelected: string) => {

        if (!theGuess) {
            return {
                isLetterMatching: false,
                isSameEventOdd: false,
                isSameNumber: false,
                isSubGate: false
            }
        }


        const guessParsed = parseGate(theGuess)
        const selectedParsed = parseGate(theSelected)

        if (!guessParsed || !selectedParsed) {
            return {
                isLetterMatching: false,
                isSameEventOdd: false,
                isSameNumber: false,
                isSubGate: false
            }
        }

        return {
            isLetterMatching: guessParsed?.letter === selectedParsed?.letter,
            isSameEventOdd: sameParity(guessParsed?.number, selectedParsed?.number),
            isSameNumber: guessParsed.number === selectedParsed.number,
            isSubGate: selectedParsed.suffix ? guessParsed.suffix === selectedParsed.suffix : guessParsed.suffix ? false : true
        }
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


    useEffect(() => {

        function onKeyDown(e: KeyboardEvent) {



            if (isIncorrectOpen) {
                setIsIncorrectOpen(false)
                return;
            }

            if (gamemode.name != 'Type the Gate') {
                return;
            }

            if (e.key === 'Enter') {
                e.preventDefault();
                handleSubmit(e);
            }
        }

        window.addEventListener('keydown', onKeyDown);

        return () => {
            window.removeEventListener('keydown', onKeyDown);
        };


    }, [selected, guess, isIncorrectOpen, questionBank])


    const handleSubmit = (e: any) => {

        if (gamemode.name != 'Type the Gate') {
            return;
        }

        if (!selected) {
            alert("No selected.")
            return;
        }

        const theGuess = guess.toUpperCase();

        const updatedColors = colors;
        let updatedQuestionBank = questionBank
        if (theGuess == selected) {
            updatedColors[selected] = '#25820c'
            setScore(prev => ({
                ...prev,
                correct: prev.correct + 1,
                total: prev.total + 1,
                remaining: prev.remaining - 1
            }))
            updatedQuestionBank = updatedQuestionBank.filter(x => x != selected)
            // handleAnswer(true)
            toast.success(`${selected} is correct!!!`, {
                description: 'Keep up the good work',
                className: 'bg-[#0ceb0c] text-white text-bold',
                action: {
                    label: 'Close',
                    onClick: () => toast.dismiss()
                },
            })
        }
        else {
            updatedColors[selected] = '#850909'
            setScore(prev => ({
                ...prev,
                incorrect: prev.incorrect + 1,
                total: prev.total + 1,
                remaining: prev.remaining - 1
            }))
            // DO NOT REMOVE ON INCORRECT
            // updatedQuestionBank = updatedQuestionBank.filter(x => x != selected)
            setLastGuess({
                guess: theGuess,
                answer: selected,
                analysis: analyzeGuess(theGuess, selected)
            })
            // setIsIncorrectOpen(true)
        }

        setColors(updatedColors)

        selectRandomGatePlane(svgMarkup, updatedColors, updatedQuestionBank)
        setGuess("")

    }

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

        const questionDomain = theElements.filter(x => theQuestionBank.some(y => y === x.id))
        const questionNotInDomain = theElements.filter(x => !theQuestionBank.some(y => y == x.id))

        // for (const planeInDomain of questionDomain) {
        //     planeInDomain.setAttribute('stroke', 'white');
        //     planeInDomain.setAttribute('strokeWidth', '6');
        // }

        // for (const planeInDomain of questionNotInDomain) {
        //     planeInDomain.setAttribute('stroke', 'red');
        //     planeInDomain.setAttribute('strokeWidth', '6');
        // }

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

    return (
        <div className="relative flex flex-col w-[100vw] h-[100vh]">
            {showCheck && (
                <div className="absolute z-100 inset-0 flex items-center justify-center top-[50%] left-[50%]">
                    <div className="text-green-500 text-10xl animate-bounce">
                        ✓
                    </div>
                </div>
            )}

            <div className="flex w-60 h-40 fixed top-10 right-0 bg-[#1d1d1d] text-white items-center justify-center">
                <p className='text-8xl'>{selected}</p>
            </div>

            <Dialog open={isIncorrectOpen}>
                <DialogContent className={"bg-[#1d1d1d]"}>
                    <DialogHeader>
                        <DialogTitle>Incorrect Answer</DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col p-4">
                        {lastGuess && (
                            <div className="flex flex-col gap-4 items-center">
                                <p>Your guess: <b>{lastGuess.guess}</b>, the answer was <b>{lastGuess.answer}</b>.</p>
                                <div className="flex gap-2 w-full justify-center">
                                    <div className="flex flex-col gap-2 items-center">
                                        {lastGuess.analysis.isLetterMatching ? <CorrectStar /> : <IncorrectStar />}

                                        <p className='text-xs'>Letter</p>
                                    </div>
                                    <div className="flex flex-col gap-2  items-center">
                                        {lastGuess.analysis.isSameEventOdd ? <CorrectStar /> : <IncorrectStar />}

                                        <p className='text-xs'>Parity</p>
                                    </div>
                                    <div className="flex flex-col gap-2 items-center">
                                        {lastGuess.analysis.isSameNumber ? <CorrectStar /> : <IncorrectStar />}
                                        <p className='text-xs'>Number</p>
                                    </div>
                                    <div className="flex flex-col gap-2 items-center">
                                        {lastGuess.analysis.isSubGate ? <CorrectStar /> : <IncorrectStar />}
                                        <p className='text-xs'>Subgate</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant={'outline'} onClick={e => {
                            setIsIncorrectOpen(false)
                            // restart()
                        }}>Dismiss</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div className="flex gap-4 items-center justify-between px-4 fixed shadow-sm w-full h-12 bg-[#1d1d1d]">
                <div className="flex gap-2 w-[40%]">
                    <Input
                        autoFocus
                        value={guess}
                        onChange={(e) => {
                            setGuess(e.target.value)
                        }}
                        className='w-64 uppercase'
                        placeholder='Guess'

                    />
                    <Button className={'bg-white text-black hover:bg-[lightgrey]'} onClick={e => {
                        handleSubmit(e)
                    }}>Submit</Button>


                </div>
                <div className="flex">
                    <Tabs value={gamemode.value} >
                        <TabsList>
                            {GAMEMODES.map(mode => (
                                <TabsTrigger value={mode.value} onClick={e => {
                                    // setGamemode(mode)
                                }}>{mode.name}</TabsTrigger>
                            ))}


                        </TabsList>
                    </Tabs>
                </div>
                {score && (
                    <div className="flex items-center justify-end gap-4 w-[40%]">
                        <p>{score.correct} for {score.total} {score.total == 0 ? "0" : Number(score.correct / score.total * 100).toFixed(2)}%</p>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline">Open</Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-60" align="start">
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel>Visual aids</DropdownMenuLabel>
                                    <DropdownMenuItem
                                        className={'flex justify-between'}
                                        onClick={e => {
                                            toggleVisualAid(!settings.showLabels, '#Labels')
                                            setSettings(prev => ({
                                                ...prev,
                                                showLabels: !prev.showLabels
                                            }))
                                        }}
                                    >
                                        Toggle Labels
                                        <Switch name={'showLabels'} checked={settings.showLabels} />
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        className={'flex justify-between'}
                                        onClick={e => {
                                            toggleVisualAid(!settings.showTaxilanes, '#Taxilanes')
                                            setSettings(prev => ({
                                                ...prev,
                                                showTaxilanes: !prev.showTaxilanes
                                            }))
                                        }}
                                    >
                                        Toggle Taxilanes
                                        <Switch name={'showTaxilanes'} checked={settings.showTaxilanes} />
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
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
                    marginTop: "4rem"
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