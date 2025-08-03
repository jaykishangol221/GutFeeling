
"use client";

import { useEffect, useState } from "react";
import { Leaf } from "lucide-react";
import { format } from "date-fns";
import { formatInTimeZone } from 'date-fns-tz';
import { analyzeTriggerFoods, AnalyzeTriggerFoodsOutput } from "@/ai/flows/analyze-trigger-foods";
import type { Entry, FoodIntake, BowelHabits, Flatulence, AnalyzeTriggerFoodsInput } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import GutHealthForm from "@/components/gut-health-form";
import EntriesList from "@/components/entries-list";
import SymptomsChart from "@/components/symptoms-chart";
import TriggerFoodAnalysis from "@/components/trigger-food-analysis";
import { supabase } from "@/lib/supabase";

const parseDateFromDB = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split('-').map(Number);
  // Create a Date object in UTC to avoid timezone shifts.
  // The month is 0-indexed in JavaScript's Date, so we subtract 1.
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}


export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [analysis, setAnalysis] = useState<AnalyzeTriggerFoodsOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  useEffect(() => {
    const fetchEntries = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .order('date', { ascending: true })
        // @ts-ignore
        .order('time', { ascending: true });

      if (error) {
        console.error('Error fetching entries:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not fetch your entries.',
        });
      } else if (data) {
        const formattedEntries = data.map(e => ({...e, date: parseDateFromDB(e.date)}));
        setEntries(formattedEntries);
      } else {
        setEntries([]);
      }
      setLoading(false);
    };

    fetchEntries();
  }, [toast]);

  const handleFormSubmit = async (data: FoodIntake | BowelHabits | Flatulence) => {
    setIsSubmitting(true);
    
    // Always format the date in UTC to prevent timezone issues.
    const dateFormatted = formatInTimeZone(data.date, 'UTC', 'yyyy-MM-dd');
    
    let newEntry: Omit<Entry, 'id' | 'created_at'> = { 
        ...data, 
        // @ts-ignore
        date: dateFormatted 
    };

    if (data.type === 'food' && data.photo && data.photo.length > 0) {
        const file = data.photo[0];
        const fileName = `${Date.now()}-${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('meal-photos')
            .upload(fileName, file);

        if (uploadError) {
            console.error('Error uploading image:', uploadError);
            toast({
                variant: 'destructive',
                title: 'Image Upload Failed',
                description: 'Could not upload your meal photo. Please try again.',
            });
            setIsSubmitting(false);
            return;
        }

        const { data: { publicUrl } } = supabase.storage
            .from('meal-photos')
            .getPublicUrl(uploadData.path);
        
        // @ts-ignore
        newEntry = { ...newEntry, photo_url: publicUrl };
    }
    
    // @ts-ignore
    delete newEntry.photo;

    // Convert associated_symptoms string to array for DB, only for relevant types
    if ('associated_symptoms' in newEntry && typeof newEntry.associated_symptoms === 'string') {
        newEntry.associated_symptoms = newEntry.associated_symptoms.split(',').map(s => s.trim()).filter(Boolean);
    }


    const { data: dbData, error: dbError } = await supabase
        .from('entries')
        .insert([newEntry])
        .select()
        .single();
    
    setIsSubmitting(false);

    if (dbError) {
        console.error('Error saving entry:', dbError);
        toast({
            variant: 'destructive',
            title: 'Save Failed',
            description: 'Your entry could not be saved. Please try again.',
        });
        return;
    }

    if (dbData) {
        const returnedEntry = { ...dbData, date: parseDateFromDB(dbData.date) } as Entry;
        setEntries(prevEntries => [...prevEntries, returnedEntry].sort((a, b) => {
            const dateComparison = a.date.getTime() - b.date.getTime();
            if (dateComparison !== 0) return dateComparison;
            // @ts-ignore
            return a.time.localeCompare(b.time);
        }));
    }

    toast({
      title: "Entry Added",
      description: `Your entry for ${format(parseDateFromDB(dateFormatted), "MMMM d, yyyy")} has been saved.`,
    });
  };

  const handleUpdateEntry = async (updatedEntry: Entry) => {
    const { id, type } = updatedEntry;
    
    // Create a clean object for the update payload
    let updateData: { [key: string]: any } = {
        date: formatInTimeZone(updatedEntry.date, 'UTC', 'yyyy-MM-dd'),
        time: updatedEntry.time,
        // Set all other optional fields to null by default
        food_items: null,
        associated_symptoms: null,
        photo_url: updatedEntry.photo_url || null, // Preserve existing photo_url
        consistency: null,
        urgency: null,
        completeness: null,
        severity: null,
    };

    // Add fields specific to the entry type
    if (type === 'food') {
        updateData.food_items = updatedEntry.food_items;
        updateData.associated_symptoms = Array.isArray(updatedEntry.associated_symptoms) 
            ? updatedEntry.associated_symptoms 
            : updatedEntry.associated_symptoms?.split(',').map(s => s.trim()).filter(Boolean) ?? [];
    } else if (type === 'bowel') {
        updateData.consistency = updatedEntry.consistency;
        updateData.urgency = updatedEntry.urgency;
        updateData.completeness = updatedEntry.completeness;
    } else if (type === 'flatulence') {
        updateData.severity = updatedEntry.severity;
        updateData.associated_symptoms = Array.isArray(updatedEntry.associated_symptoms) 
            ? updatedEntry.associated_symptoms 
            : updatedEntry.associated_symptoms?.split(',').map(s => s.trim()).filter(Boolean) ?? [];
    }
    
    // This is not needed for update operations and can cause errors
    // @ts-ignore
    delete updateData.photo;

    const { data, error } = await supabase
      .from('entries')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating entry:', error);
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Your entry could not be updated. Please try again.',
      });
      return;
    }

    if (data) {
      const newEntry = { ...data, date: parseDateFromDB(data.date) } as Entry;
      setEntries((prevEntries) =>
        prevEntries.map((e) => (e.id === id ? newEntry : e)).sort((a, b) => {
            const dateComparison = a.date.getTime() - b.date.getTime();
            if (dateComparison !== 0) return dateComparison;
            // @ts-ignore
            return a.time.localeCompare(b.time);
        })
      );
      toast({
        title: 'Entry Updated',
        description: 'Your entry has been successfully updated.',
      });
    }
  };


  const handleDeleteEntry = async (entryId: number) => {
    const { error } = await supabase
      .from('entries')
      .delete()
      .eq('id', entryId);

    if (error) {
        console.error('Error deleting entry:', error);
        toast({
            variant: 'destructive',
            title: 'Delete Failed',
            description: 'Your entry could not be deleted.',
        });
        return;
    }
    
    setEntries(prevEntries => prevEntries.filter(e => e.id !== entryId));
    toast({
        title: 'Entry Deleted',
        description: 'Your entry has been successfully deleted.',
    });
  };

  const groupEntriesByDay = (entries: Entry[]): AnalyzeTriggerFoodsInput => {
    const grouped = entries.reduce((acc, entry) => {
      const dateStr = formatInTimeZone(entry.date, 'UTC', 'yyyy-MM-dd');
      if (!acc[dateStr]) {
        acc[dateStr] = {
          date: dateStr,
          food_intake: [],
          bowel_habits: [],
          flatulence: [],
        };
      }
      
      let associated_symptoms: string[] = [];
       if ('associated_symptoms' in entry && entry.associated_symptoms) {
         if (typeof entry.associated_symptoms === 'string') {
            associated_symptoms = entry.associated_symptoms?.split(',').map(s => s.trim()).filter(Boolean) ?? [];
         } else if (Array.isArray(entry.associated_symptoms)) {
            // @ts-ignore
            associated_symptoms = entry.associated_symptoms;
        }
      }


      const formattedEntry = {
        ...entry,
        associated_symptoms,
      };

      if (entry.type === 'food') {
        // @ts-ignore
        acc[dateStr].food_intake.push(formattedEntry);
      } else if (entry.type === 'bowel') {
        // @ts-ignore
        acc[dateStr].bowel_habits.push(formattedEntry);
      } else if (entry.type === 'flatulence') {
        // @ts-ignore
        acc[dateStr].flatulence.push(formattedEntry);
      }

      return acc;
    }, {} as Record<string, AnalyzeTriggerFoodsInput[number]>);

    return Object.values(grouped).sort((a,b) => parseDateFromDB(a.date).getTime() - parseDateFromDB(b.date).getTime());
  }


  const handleAnalyze = async () => {
    if (entries.length < 2) {
      toast({
        variant: "destructive",
        title: "Not enough data",
        description: "Please add at least two days of entries for an effective analysis.",
      });
      return;
    }
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const preparedData = groupEntriesByDay(entries);
      const result = await analyzeTriggerFoods(preparedData);
      setAnalysis(result);
    } catch (error) {
      console.error("Failed to analyze trigger foods:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Something went wrong while analyzing your data. Please try again.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <Leaf className="h-7 w-7 text-primary" />
              <h1 className="text-2xl font-bold font-headline text-foreground">
                GutFeeling
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 flex flex-col gap-8">
            <GutHealthForm onSubmit={handleFormSubmit} isSubmitting={isSubmitting} />
          </div>

          <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <TriggerFoodAnalysis onAnalyze={handleAnalyze} analysis={analysis} isAnalyzing={isAnalyzing} />
              <SymptomsChart entries={entries} />
            </div>
            <EntriesList 
              entries={entries} 
              isLoading={loading}
              onUpdateEntry={handleUpdateEntry}
              onDeleteEntry={handleDeleteEntry}
            />
          </div>
        </div>
      </main>
      
      <footer className="py-4 border-t">
          <div className="container mx-auto text-center text-sm text-muted-foreground">
              <p>&copy; {new Date().getFullYear()} GutFeeling. All rights reserved.</p>
          </div>
      </footer>
    </div>
  );
}
