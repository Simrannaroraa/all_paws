

"use client";

import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { parse, isEqual, format, startOfMinute } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, Timestamp, serverTimestamp } from 'firebase/firestore';

export interface Reminder {
    id: string;
    title: string;
    time: string; // Stored in HH:mm format
    description: string;
    completed: boolean;
    date: Date;
}

interface ReminderContextType {
  reminders: Reminder[];
  addReminder: (reminder: Omit<Reminder, 'id' | 'userId'>) => Promise<void>;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
}

export const ReminderContext = createContext<ReminderContextType | undefined>(undefined);

export const ReminderProvider = ({ children }: { children: ReactNode }) => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) {
      setReminders([]);
      return;
    }

    const remindersColRef = collection(db, 'users', user.uid, 'reminders');
    const q = query(remindersColRef);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const userReminders = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: (data.date as Timestamp).toDate(),
        } as Reminder;
      });
      setReminders(userReminders);
    }, (error) => {
        console.error("Error fetching reminders: ", error);
    });

    return () => unsubscribe();
  }, [user]);

  const addReminder = async (reminder: Omit<Reminder, 'id' | 'userId'>) => {
    if (!user) return;
    const remindersColRef = collection(db, 'users', user.uid, 'reminders');
    await addDoc(remindersColRef, {
      ...reminder,
      date: Timestamp.fromDate(reminder.date)
    });
  };

  const toggleReminder = async (id: string) => {
    if (!user) return;
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;
    const reminderRef = doc(db, 'users', user.uid, 'reminders', id);
    await updateDoc(reminderRef, { completed: !reminder.completed });
  };
  
  const deleteReminder = async (id: string) => {
    if (!user) return;
    const reminderRef = doc(db, 'users', user.uid, 'reminders', id);
    await deleteDoc(reminderRef);
  };

  const checkReminders = useCallback(() => {
    if (!user) return;
    const now = startOfMinute(new Date());

    reminders.forEach(reminder => {
      if (reminder.completed) return;
      
      const reminderDateTime = parse(`${format(reminder.date, 'yyyy-MM-dd')} ${reminder.time}`, 'yyyy-MM-dd HH:mm', new Date());

      if (isEqual(now, reminderDateTime)) {
        toast({
          title: `Reminder: ${reminder.title}`,
          description: `It's time for: ${reminder.description || 'No description'}. Time: ${format(new Date(`1970-01-01T${reminder.time}`), 'h:mm a')}`,
          action: (
            <Button size="sm" onClick={() => toggleReminder(reminder.id)}>
              Mark Completed
            </Button>
          ),
          duration: 10000,
        });
      }
    });
  }, [reminders, user, toast, toggleReminder]);

  useEffect(() => {
    const interval = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [checkReminders]);

  const value = { reminders, addReminder, toggleReminder, deleteReminder };

  return <ReminderContext.Provider value={value}>{children}</ReminderContext.Provider>;
};
