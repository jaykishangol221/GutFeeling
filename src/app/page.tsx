
"use client";

import { useEffect, useState } from "react";
import { Leaf } from "lucide-react";
import { format, parseISO } from "date-fns";
import { formatInTimeZone } from 'date-fns-tz';
import { analyzeTriggerFoods, AnalyzeTriggerFoodsOutput } from "@/ai/flows/analyze-trigger-foods";
import type { Entry, FoodIntake, BowelHabits, Flatulence } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import GutHealthForm from "@/components/gut-health-form";
import EntriesList from "@/components/entries-list";
import SymptomsChart from "@/components/symptoms-chart";
import TriggerFoodAnalysis from "@/components/trigger-food-analysis";
import type { AnalyzeTriggerFoodsInput } from "@/lib/types";
import { supabase } from "@/lib/supabase";

const parseDateFromDB = (dateStr: string): Date => {
  // Supabase stores 'YYYY-MM-DD'. Create a date object interpreting it as UTC.
  // Appending T12:00:00Z ensures it's parsed as noon UTC, avoiding timezone shifts
  // that can happen at midnight.
  return new Date(`${dateStr}T12:00:00Z`);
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
    
    // Always format the date in UTC to prevent timezone shifts.
    const dateFormatted = formatInTimeZone(data.date, 'UTC', 'yyyy-MM-dd');
    
    let newEntry: Omit<Entry, 'id'> = { 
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
        
        newEntry = { ...newEntry, photo_url: publicUrl };
    }
    
    // @ts-ignore
    delete newEntry.photo;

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
      description: `Your entry for ${format(parseDateFromDB(dateFormatted), "MMMM d, yyyy", { timeZone: 'UTC' })} has been saved.`,
    });
  };

  const handleUpdateEntry = async (updatedEntry: Entry) => {
    const { id, type } = updatedEntry;

    // Always format the date in UTC to prevent timezone shifts.
    const dateFormatted = formatInTimeZone(updatedEntry.date, 'UTC', 'yyyy-MM-dd');

    let updateData: Partial<Omit<Entry, 'id' | 'type'>> & { date: string } = {
      date: dateFormatted,
      time: 'time' in updatedEntry ? updatedEntry.time : '00:00',
    };
    
    if (type === 'food') {
        const foodEntry = updatedEntry as FoodIntake;
        updateData = {
            ...updateData,
            food_items: foodEntry.food_items || null,
            associated_symptoms: foodEntry.associated_symptoms || null,
            photo_url: foodEntry.photo_url || null,
            // Explicitly nullify fields from other types
            consistency: null,
            urgency: null,
            completeness: null,
            severity: null,
        };
    } else if (type === 'bowel') {
        const bowelEntry = updatedEntry as BowelHabits;
        updateData = {
            ...updateData,
            consistency: bowelEntry.consistency,
            urgency: bowelEntry.urgency,
            completeness: bowelEntry.completeness,
            // Explicitly nullify fields from other types
            food_items: null,
            associated_symptoms: null,
            photo_url: null,
            severity: null,
        };
    } else if (type === 'flatulence') {
        const flatulenceEntry = updatedEntry as Flatulence;
        updateData = {
            ...updateData,
            severity: flatulenceEntry.severity,
            associated_symptoms: flatulenceEntry.associated_symptoms || null,
            // Explicitly nullify fields from other types
            food_items: null,
            photo_url: null,
            consistency: null,
            urgency: null,
            completeness: null,
        };
    }
    
    // Remove any keys that have `undefined` as a value, as Supabase rejects them.
    Object.keys(updateData).forEach(key => (updateData as any)[key] === undefined && delete (updateData as any)[key]);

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
      if ('associated_symptoms' in entry && typeof entry.associated_symptoms === 'string') {
        associated_symptoms = entry.associated_symptoms?.split(',').map(s => s.trim()).filter(Boolean) ?? [];
      } else if ('associated_symptoms' in entry && Array.isArray(entry.associated_symptoms)) {
        // @ts-ignore
        associated_symptoms = entry.associated_symptoms;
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

    return Object.values(grouped).sort((a,b) => parseISO(a.date).getTime() - parseISO(b.date).getTime());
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
