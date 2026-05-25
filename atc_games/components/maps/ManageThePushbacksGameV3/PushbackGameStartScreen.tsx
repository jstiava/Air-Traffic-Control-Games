'use client'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { useState } from "react"

export default function PushbackGameStartScreen({
    onStart
}: {
    onStart: any
}) {

    const [isStartOpen, setIsStartOpen] = useState(true)

    return (
        <Dialog open={isStartOpen}>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>Manage the pushbacks</DialogTitle>
                    <div className="inline opacity-50">
                        <br />
                        <p>How to play: </p>
                        <ol>
                            <li>1. A gate is chosen at random and its name is displayed on screen.</li>
                            <li>2. Click on the plane parked at that gate.</li>
                            <li>3. If correct, the plane will turn green, when wrong, red.</li>
                            <li>4. After each selection, the next gate/question will immidiately update.</li>
                        </ol>
                        <br />
                        <p>More: </p>
                        <ol>
                            <li>A. Showing labels and taxilanes can make it easier.</li>
                        </ol>
                        <br />
                    </div>
                </DialogHeader>
                <div className="flex justify-end">
                    <Button onClick={e => {
                        setIsStartOpen(false)
                        onStart()
                    }}><Play />Start</Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}