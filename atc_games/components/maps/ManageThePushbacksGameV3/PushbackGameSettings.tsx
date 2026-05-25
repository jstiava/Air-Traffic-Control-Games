'use client'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react"
import { FieldDescription, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

export default function PushbackGameSettings({
    isOpen,
    setIsOpen,
    onClose,
    settings,
    handleSettingsChange
}: {
    isOpen: boolean
    setIsOpen: Dispatch<SetStateAction<boolean>>,
    onClose: any,
    settings: Record<string, any>,
    handleSettingsChange: (key : string, value: any) => any
}) {




    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            if (!open) {
                onClose();
                setIsOpen(false);
            }
        }}>
            
            <DialogContent >
                <DialogHeader>
                    <DialogTitle>Pause Menu - Game Settings</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-5 w-full h-fit p-2">
                    {Object.entries(settings).map(([_, setting]) => {

                        return (
                            <div key={`${setting.key}_${setting.value}`} className="flex justify-between items-start w-full">
                                <div className="flex flex-col gap-1 w-full max-w-[80%]">
                                    <FieldLabel>{setting.name}</FieldLabel>
                                    {setting.description && (
                                        <FieldDescription>{setting.description}</FieldDescription>
                                    )}
                                </div>
                                <Switch onCheckedChange={(checked) => {
                                    handleSettingsChange(setting.key, checked)
                                }} checked={setting.value} />
                            </div>

                        )
                    })}
                </div>
            </DialogContent>
        </Dialog>
    )
}