

"use client";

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
import { DayContent, DayProps } from 'react-day-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';


const generateTimeOptions = () => {
    const options = [];
    for (let i = 0; i < 24; i++) {
        const hour = i.toString().padStart(2, '0');
        options.push(`${hour}:00`);
        options.push(`${hour}:30`);
    }
    return options;
};

export default function RemindersPage() {
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { reminders, addReminder, toggleReminder, deleteReminder } = useReminders();
    
    // Form state for new reminder
    const [newTitle, setNewTitle] = useState('');
    const [newTime, setNewTime] = useState('');
    const [newDescription, setNewDescription] = useState('');

    const timeOptions = generateTimeOptions();

    const selectedDateReminders = reminders.filter(r => date && isSameDay(r.date, date)).sort((a,b) => a.time.localeCompare(b.time));

    const handleAddReminder = () => {
        if (!newTitle || !newTime || !date) return;

        addReminder({
            id: crypto.randomUUID(),
            title: newTitle,
            time: newTime,
            description: newDescription,
            completed: false,
            date: date,
        });

        // Reset form and close dialog
        setNewTitle('');
        setNewTime('');
        setNewDescription('');
        setIsDialogOpen(false);
    };

    const datesWithReminders = reminders.map(r => r.date);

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
                                    Day: ({ date, ...props }: DayProps) => {
                                        const hasReminder = datesWithReminders.some(d => isSameDay(d, date));
                                        return (
                                            <div className="relative flex items-center justify-center h-full w-full">
                                                <DayContent date={date} {...props} />
                                                {hasReminder && !props.outside && (
                                                    <PawPrint className="absolute bottom-1 right-1 h-3 w-3 text-primary/50" />
                                                )}
                                            </div>
                                        );
                                    }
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
                                                    {reminder.time}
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
                     <Card className="shadow-lg text-center p-6 flex flex-col items-center justify-center space-y-4 h-full">
                        <p className="font-semibold text-muted-foreground">Selected Date</p>
                        <p className="text-4xl font-bold font-headline">{date ? format(date, 'd') : '--'}</p>
                        <p className="text-lg text-muted-foreground">{date ? format(date, 'MMMM yyyy') : 'No date selected'}</p>
                        
                        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                                <Button className="w-full mt-auto">
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add Reminder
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
                                        <Label htmlFor="time">Time</Label>
                                        <Select value={newTime} onValueChange={setNewTime}>
                                            <SelectTrigger id="time">
                                                <SelectValue placeholder="Select a time" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <ScrollArea className="h-48">
                                                    {timeOptions.map(time => (
                                                        <SelectItem key={time} value={time}>{time}</SelectItem>
                                                    ))}
                                                </ScrollArea>
                                            </SelectContent>
                                        </Select>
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
