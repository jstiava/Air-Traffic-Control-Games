'use client'

import { JSX, useEffect, useRef, useState } from "react"
import GatesDriver, { Gate } from "./GatesDriver"
import useStopwatch from "@/components/useStopwatch"
import { Button } from "@/components/ui/button"
import { CircleCheck, CircleX, Pause, Settings } from "lucide-react"
import PushbackGameStartScreen from "./PushbackGameStartScreen"
import PushbackGameSettings from "./PushbackGameSettings"

const svgProps = {
    'width': "100%",
    'height': "115vh",
    style: {
        marginTop: "3rem",
    },
    'viewBox': "0 0 4747 2419",
    'fill': "none",
    'xmlns': "http://www.w3.org/2000/svg",
    'xmlnsXlink': "http://www.w3.org/1999/xlink"
}

const INITIAL_SCOREBOARD = {
    correct: 0,
    incorrect: 0,
    completed: 0,
    remaining: 0,
    total: 0,
    averageTime: 0
}

const INITIAL_SETTINGS = {
    isLabelsOn: {
        value: false,
        key: 'isLabelsOn',
        name: "Show Labels",
        description: "Reduced difficulty",
        datatype: 'boolean'
    },
    // isTaxiwaysOn: {
    //     value: false,
    //     key: 'isTaxiwaysOn',
    //     name: "Show Taxiways",
    //     datatype: 'boolean'
    // },
    isProgressShown: {
        value: false,
        key: 'isProgressShown',
        name: 'Show Progress',
        datatype: 'boolean'
    },
    showLastIfWrong: {
        value: true,
        key: 'showLastIfWrong',
        name: "Show last wrong gate.",
        datatype: 'boolean'
    }
}

export default function PushbackGame({
    addToSvg,
    theGatesStringified,
    labels
}: {
    addToSvg: JSX.Element,
    theGatesStringified: string,
    labels: JSX.Element
}) {

    const Stopwatch = useStopwatch();

    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null)
    const [gameState, setGameState] = useState('pregame')
    const [selected, setSelected] = useState<Gate | null>(null);
    const [history, setHistory] = useState<{
        id: string,
        isCorrect: boolean,
        answer: string,
        guess: string,
        time_to_answer: number
    }[]>([]);
    const [settings, setSettings] = useState<Record<string, any>>(INITIAL_SETTINGS)
    const [colors, setColors] = useState<any>({});
    const [score, setScore] = useState({
        ...INITIAL_SCOREBOARD,
        total: JSON.parse(theGatesStringified).length
    });
    const [questionBank, setQuestionBank] = useState<Gate[]>([]);
    const [lastGuess, setLastGuess] = useState({
        id: 'string',
        isCorrect: false,
        answer: 'string',
        guess: 'string',
        time_to_answer: 0,
        // analysis: {
        //     isLetterMatching: false,
        //     isSameEventOdd: false,
        //     isSameNumber: false,
        //     isSubGate: false
        // }
    });

    const handleSettingsChange = (key: string, value: any) => {

        const theSetting = settings[key]

        if (!theSetting) {
            alert("No setting found.")
            return;
        }

        setSettings(prev => ({
            ...prev,
            [key]: {
                ...theSetting,
                value
            }
        }))
    }

    const selectRandomPlaneFromQuestionBank = (theLastGuess?: typeof lastGuess) => {

        if (!questionBank) {
            alert("Question bank is null.")
            return;
        }

        if (questionBank.length == 0) {
            endGame()
        }

        // TODO - do not allow duplicates unless no other option.
        const questionDomain = questionBank.filter(x => {
            if (theLastGuess && theLastGuess.isCorrect) {
                return x.id != theLastGuess.answer
            }
            return true
        })
        setQuestionBank(questionDomain)
        const questionDomainNoRepeats = questionDomain.length > 1 && theLastGuess ? questionDomain.filter(x => {
            return x.id != theLastGuess.answer
        }) : questionDomain

        const randomElement = questionDomainNoRepeats[
            Math.floor(Math.random() * questionDomainNoRepeats.length)
        ];

        setSelected(randomElement)
        Stopwatch.restart();
    }

    const pauseGame = () => {
        Stopwatch.pause()
        setGameState('pause')
        setIsSettingsOpen(true)
        return;
    }

    const endGame = () => {
        alert("End game")
        return;
    }

    const startGame = () => {
        setGameState('playing')
        selectRandomPlaneFromQuestionBank();
    }

    const handleClickGate = (clickedGateId: string) => {

        if (!selected) {
            alert("Click with no selection present.")
            return;
        }

        const timeAtClick = Stopwatch.stop()
        const updatedColors = colors;
        if (selected.id == clickedGateId) {
            updatedColors[selected.id] = '#40c91a'
            setScore(prev => ({
                ...prev,
                correct: prev.correct + 1,
                remaining: prev.remaining - 1,
                completed: prev.completed + 1
            }))
        }
        else {
            updatedColors[selected.id] = '#e40e0e'
            setScore(prev => ({
                ...prev,
                incorrect: prev.incorrect + 1,
                remaining: prev.remaining - 1,
                completed: prev.completed + 1
            }))
        }

        const record = {
            id: crypto.randomUUID(),
            isCorrect: selected.id == clickedGateId,
            answer: selected.id,
            guess: clickedGateId,
            time_to_answer: Number(timeAtClick.toFixed(3))
        }

        setHistory(prev => {
            const copy = [...prev]
            copy.push(record)
            return copy
        })
        setLastGuess(record)
        selectRandomPlaneFromQuestionBank(record)
    }

    useEffect(() => {
        setQuestionBank(JSON.parse(theGatesStringified))
    }, [])

    useEffect(() => {
        if (!scrollRef.current) return

        scrollRef.current.scrollTo({
            left: scrollRef.current.scrollWidth,
            behavior: 'smooth'
        })
    }, [history])

    if (gameState == 'pregame' || !settings) {
        return (
            <>
                <div className="flex justify-between items-center fixed top-0 left-0 w-full h-16 bg-[#1c1c1c] shadom-sm px-8">
                    <div className="flex gap-2 w-[40%]">
                        <div ref={scrollRef} className=" flex gap-1 overflow-x-scroll w-[26rem]">
                            {history.map((answer, i) => {

                                if (answer.isCorrect) {
                                    return (
                                        <Button key={`${answer.answer}_${answer.id}_right`} className={'w-20 bg-[green] text-white text-xs'}><CircleCheck />{(answer.time_to_answer / 1000).toFixed(3)}</Button>
                                    )
                                }

                                return (
                                    <Button key={`${answer.answer}_${answer.id}`} className={'w-20 bg-[red] text-white text-xs'}><CircleX />{(answer.time_to_answer / 1000).toFixed(3)}</Button>
                                )
                            })}
                        </div>
                    </div>
                    <div className="flex absolute left-[calc(50%-2.5rem)] items-center justify-center w-20 h-12 border border-3 border-white">
                        <p className="font-bold text-2xl">{selected ? selected.id : '--'}</p>
                    </div>
                    <div className="flex items-center justify-end gap-4 w-[45%]">
                        <p>{Number(!history || history.length == 0 ? '--' : history.map(x => x.time_to_answer).reduce((acc, val) => acc + val, 0) / history.length / 1000).toFixed(3)}</p>
                        <Button variant={'outline'} onClick={e => {
                            Stopwatch.pause()
                            pauseGame()
                        }}><Pause /></Button>
                        <PushbackGameSettings
                            isOpen={isSettingsOpen}
                            setIsOpen={setIsSettingsOpen}
                            settings={settings}
                            handleSettingsChange={handleSettingsChange}
                            onClose={() => {
                                setGameState('playing')
                                Stopwatch.start()
                            }}

                        />
                    </div>
                </div>
                <PushbackGameStartScreen
                    onStart={() => {
                        startGame()
                    }}
                />
                <svg {...svgProps}>
                    {addToSvg}

                </svg>
            </>
        )
    }

    return (
        <>
            <div className="flex justify-between items-center fixed top-0 left-0 w-full h-16 bg-[#1c1c1c] shadom-sm px-8">
                <div className="flex gap-2 w-[40%]">
                    <div ref={scrollRef} className=" flex gap-1 overflow-x-scroll w-[26rem]">
                        {history.map((answer, i) => {

                            if (answer.isCorrect) {
                                return (
                                    <Button key={`${answer.answer}_${answer.id}_right`} className={'w-20 bg-[green] text-white text-xs'}><CircleCheck />{(answer.time_to_answer / 1000).toFixed(3)}</Button>
                                )
                            }

                            return (
                                <Button key={`${answer.answer}_${answer.id}`} className={'w-20 bg-[red] text-white text-xs'}><CircleX />{(answer.time_to_answer / 1000).toFixed(3)}</Button>
                            )
                        })}
                    </div>
                </div>
                <div className="flex absolute left-[calc(50%-2.5rem)] items-center justify-center w-20 h-12 border border-3 border-white">
                    <p className="font-bold text-2xl">{selected ? selected.id : '--'}</p>
                </div>
                <div className="text-sm flex items-center justify-end gap-4 w-[45%]">
                    <p><span className="text-[#40c91a]">{score.correct}</span> / <span className="text-[#e40e0e]">{score.incorrect}</span> / {score.completed} </p>
                    <p>{Number(score.correct / score.total * 100).toFixed(0)}%</p>
                    <p className="text-sm">{Number(!history || history.length == 0 ? '--' : history.map(x => x.time_to_answer).reduce((acc, val) => acc + val, 0) / history.length / 1000).toFixed(3)}s</p>
                    <Button variant={'outline'} onClick={e => {
                        Stopwatch.pause()
                        pauseGame()
                    }}><Pause /></Button>
                    <Button onClick={e => pauseGame()} variant={'outline'}><Settings /></Button>
                    <PushbackGameSettings
                        settings={settings}
                        handleSettingsChange={handleSettingsChange}
                        isOpen={isSettingsOpen}
                        setIsOpen={setIsSettingsOpen}
                        onClose={() => {
                            setGameState('playing')
                            Stopwatch.start()
                        }}
                    />
                </div>
            </div>
            <svg {...svgProps}>
                {addToSvg}
                {settings.isLabelsOn.value && <g>{labels}</g>}
                <GatesDriver
                    gates={JSON.parse(theGatesStringified)}
                    selected={selected}
                    colors={colors}
                    handleGateClick={handleClickGate}
                    settings={settings}
                    lastGuess={lastGuess}
                />
            </svg>
        </>
    )

}