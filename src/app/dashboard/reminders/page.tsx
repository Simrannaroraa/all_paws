

"use client";

import * as React from 'react';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from '@/components/ui/textarea';
import { format, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { CalendarCheck, PlusCircle, Trash2, PawPrint } from 'lucide-react';
import { useReminders } from '@/hooks/use-reminders';
import { DayContent, DayProps, useDayRender } from 'react-day-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';


const generateTimeOptions = (type: 'hour' | 'minute') => {
    const options = [];
    if (type === 'hour') {
        for (let i = 1; i <= 12; i++) {
            options.push(i.toString().padStart(2, '0'));
        }
    } else { // minute
        for (let i = 0; i < 60; i++) {
            options.push(i.toString().padStart(2, '0'));
        }
    }
    return options;
};

export default function RemindersPage() {
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { reminders, addReminder, toggleReminder, deleteReminder } = useReminders();
    
    // Form state for new reminder
    const [newTitle, setNewTitle] = useState('');
    const [newHour, setNewHour] = useState('');
    const [newMinute, setNewMinute] = useState('');
    const [newAmPm, setNewAmPm] = useState('AM');
    const [newDescription, setNewDescription] = useState('');

    const hourOptions = generateTimeOptions('hour');
    const minuteOptions = generateTimeOptions('minute');

    const selectedDateReminders = reminders.filter(r => date && isSameDay(r.date, date)).sort((a,b) => {
        const timeA = parseInt(a.time.replace(':', ''), 10);
        const timeB = parseInt(b.time.replace(':', ''), 10);
        return timeA - timeB;
    });

    const handleAddReminder = () => {
        if (!newTitle || !newHour || !newMinute || !date) return;
        
        let hour24 = parseInt(newHour, 10);
        if (newAmPm === 'PM' && hour24 < 12) {
            hour24 += 12;
        }
        if (newAmPm === 'AM' && hour24 === 12) {
            hour24 = 0;
        }

        const formattedTime = `${hour24.toString().padStart(2, '0')}:${newMinute}`;

        addReminder({
            id: crypto.randomUUID(),
            title: newTitle,
            time: format(new Date(0, 0, 0, hour24, parseInt(newMinute)), 'HH:mm'),
            description: newDescription,
            completed: false,
            date: date,
        });

        // Reset form and close dialog
        setNewTitle('');
        setNewHour('');
        setNewMinute('');
        setNewAmPm('AM');
        setNewDescription('');
        setIsDialogOpen(false);
    };

    const datesWithReminders = reminders.map(r => r.date);
    
    function CustomDay(props: DayProps) {
        const ref = React.useRef<HTMLButtonElement>(null);
        const { buttonProps, isButton, divProps } = useDayRender(props.date, props.displayMonth, ref);
        const hasReminder = datesWithReminders.some(d => isSameDay(d, props.date));
    
        if (isButton) {
            return (
                <div className="relative">
                    <button ref={ref} {...buttonProps}>
                        <DayContent {...props} />
                    </button>
                    {hasReminder && <PawPrint className="absolute bottom-1 right-1 h-3 w-3 text-primary/50 pointer-events-none" />}
                </div>
            );
        }
        return <div {...divProps}><DayContent {...props} /></div>;
    }


    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">
                    Reminders
                </h1>
                <p className="text-muted-foreground">
                    Keep track of your pet's schedule, from vet appointments to play dates.
                </p>
            </div>
            
            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-2 space-y-6">
                    <Card className="shadow-lg">
                        <CardContent className="p-2 md:p-6 flex justify-center">
                           <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                className="rounded-md"
                                components={{
                                    Day: CustomDay
                                }}
                            />
                        </CardContent>
                    </Card>
                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle className="font-headline text-xl">Schedules for {date ? format(date, 'PPP') : 'today'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {selectedDateReminders.length > 0 ? (
                                <ul className="space-y-4">
                                    {selectedDateReminders.map(reminder => (
                                        <li key={reminder.id} className="flex items-start gap-4 p-4 border rounded-lg bg-secondary/30">
                                            <Checkbox
                                                id={`reminder-${reminder.id}`}
                                                checked={reminder.completed}
                                                onCheckedChange={() => toggleReminder(reminder.id)}
                                                className="mt-1"
                                            />
                                            <div className="flex-1 grid gap-1">
                                                <label
                                                    htmlFor={`reminder-${reminder.id}`}
                                                    className={cn("font-semibold cursor-pointer", reminder.completed && "line-through text-muted-foreground")}
                                                >
                                                    {reminder.title}
                                                </label>
                                                <p className={cn("text-sm text-muted-foreground", reminder.completed && "line-through")}>
                                                    {format(new Date(`1970-01-01T${reminder.time}:00`), 'h:mm a')}
                                                </p>
                                                {reminder.description && (
                                                    <p className={cn("text-sm text-muted-foreground", reminder.completed && "line-through")}>
                                                        {reminder.description}
                                                    </p>
                                                )}
                                            </div>
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => deleteReminder(reminder.id)}>
                                                <Trash2 className="h-4 w-4 text-destructive/70"/>
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-40 text-center border-2 border-dashed rounded-lg border-border">
                                    <CalendarCheck className="w-8 h-8 text-muted-foreground mb-2" />
                                    <h3 className="text-lg font-semibold">No Reminders</h3>
                                    <p className="text-sm text-muted-foreground">No events scheduled for this day.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-1">
                     <Card className="shadow-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-center sm:text-left">
                            <p className="text-5xl font-bold font-headline">{date ? format(date, 'd') : '--'}</p>
                            <p className="text-md text-muted-foreground">{date ? format(date, 'MMMM yyyy') : 'No date selected'}</p>
                        </div>
                        
                        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                                <Button className="w-full sm:w-auto" disabled={!date}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add 
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add a new reminder for {date ? format(date, 'PPP') : ''}</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="title">Title</Label>
                                        <Input id="title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g., Vet Appointment" />
                                    </div>
                                     <div className="space-y-2">
                                        <Label>Time</Label>
                                        <div className="grid grid-cols-3 gap-2">
                                            <Select value={newHour} onValueChange={setNewHour}>
                                                <SelectTrigger><SelectValue placeholder="Hour" /></SelectTrigger>
                                                <SelectContent><ScrollArea className="h-48">{hourOptions.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</ScrollArea></SelectContent>
                                            </Select>
                                            <Select value={newMinute} onValueChange={setNewMinute}>
                                                <SelectTrigger><SelectValue placeholder="Min" /></SelectTrigger>
                                                <SelectContent><ScrollArea className="h-48">{minuteOptions.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</ScrollArea></SelectContent>
                                            </Select>
                                            <Select value={newAmPm} onValueChange={(v: 'AM' | 'PM') => setNewAmPm(v)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="AM">AM</SelectItem>
                                                    <SelectItem value="PM">PM</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="description">Description (Optional)</Label>
                                        <Textarea id="description" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} placeholder="e.g., Annual check-up and vaccinations" />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button onClick={handleAddReminder}>Save Reminder</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </Card>
                </div>
            </div>
        </div>
    );
}
