
"use client";

import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { parse, isBefore, isEqual, format } from 'date-fns';

export interface Reminder {
    id: string;
    title: string;
    time: string;
    description: string;
    completed: boolean;
    date: Date;
}

interface ReminderContextType {
  reminders: Reminder[];
  addReminder: (reminder: Reminder) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
}

export const ReminderContext = createContext<ReminderContextType | undefined>(undefined);

export const ReminderProvider = ({ children }: { children: ReactNode }) => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedReminders = localStorage.getItem('all-paws-reminders');
      if (storedReminders) {
        // Dates need to be parsed back from strings
        const parsedReminders = JSON.parse(storedReminders).map((r: any) => ({
            ...r,
            date: new Date(r.date)
        }));
        setReminders(parsedReminders);
      }
    } catch (error) {
      console.error("Failed to parse reminders from localStorage", error);
      localStorage.removeItem('all-paws-reminders');
    }
  }, []);

  useEffect(() => {
    try {
        localStorage.setItem('all-paws-reminders', JSON.stringify(reminders));
    } catch (error) {
        console.error("Failed to save reminders to localStorage", error);
    }
  }, [reminders]);

  const addReminder = (reminder: Reminder) => {
    setReminders(prev => [...prev, reminder]);
  };

  const toggleReminder = (id: string) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
  };
  
  const deleteReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  const checkReminders = useCallback(() => {
    const now = new Date();
    reminders.forEach(reminder => {
      const reminderDateTime = parse(`${format(reminder.date, 'yyyy-MM-dd')} ${reminder.time}`, 'yyyy-MM-dd HH:mm', new Date());

      if (!reminder.completed && (isEqual(now, reminderDateTime) || (isBefore(now, reminderDateTime) && reminderDateTime.getTime() - now.getTime() < 60000))) {
        toast({
          title: `Reminder: ${reminder.title}`,
          description: `It's time for: ${reminder.description || 'No description'}. Time: ${reminder.time}`,
          action: (
            <Button size="sm" onClick={() => toggleReminder(reminder.id)}>
              Mark Completed
            </Button>
          ),
          duration: 10000,
        });
      }
    });
  }, [reminders, toast, toggleReminder]);

  useEffect(() => {
    const interval = setInterval(() => {
      checkReminders();
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [checkReminders]);


  const value = { reminders, addReminder, toggleReminder, deleteReminder };

  return <ReminderContext.Provider value={value}>{children}</ReminderContext.Provider>;
};
