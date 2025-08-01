"use client";

import { useState } from "react";
import { Leaf, Bot, Activity, NotebookText } from "lucide-react";
import { format } from "date-fns";
import { analyzeTriggerFoods } from "@/ai/flows/analyze-trigger-foods";
import type { GutHealthEntry, GutHealthFormValues } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import GutHealthForm from "@/components/gut-health-form";
import EntriesList from "@/components/entries-list";
import SymptomsChart from "@/components/symptoms-chart";
import TriggerFoodAnalysis from "@/components/trigger-food-analysis";
import type { AnalyzeTriggerFoodsOutput } from "@/ai/flows/analyze-trigger-foods";

const initialEntries: GutHealthEntry[] = [
  {
    date: '2024-07-20',
    flatulence: { frequency: 5, severity: 'moderate', associated_symptoms: ['bloating'] },
    bowel_habits: { frequency: 1, consistency: 4, urgency: false, completeness: true },
    food_intake: [
      { time: '09:00', food_items: [{ name: 'Oatmeal', quantity: '1 bowl' }, { name: 'Coffee', quantity: '1 cup' }], associated_symptoms: [] },
      { time: '13:00', food_items: [{ name: 'Chicken Salad Sandwich', quantity: '1' }], associated_symptoms: ['gas'] },
      { time: '19:00', food_items: [{ name: 'Pasta with Tomato Sauce', quantity: '1 plate' }], associated_symptoms: ['bloating'] }
    ]
  },
  {
    date: '2024-07-21',
    flatulence: { frequency: 8, severity: 'severe', associated_symptoms: ['bloating', 'pain'] },
    bowel_habits: { frequency: 3, consistency: 6, urgency: true, completeness: false },
    food_intake: [
      { time: '08:30', food_items: [{ name: 'Scrambled Eggs', quantity: '2' }, { name: 'Toast with butter', quantity: '2 slices' }], associated_symptoms: [] },
      { time: '12:30', food_items: [{ name: 'Spicy Lentil Soup', quantity: '1 bowl' }], associated_symptoms: ['gas', 'cramps'] },
      { time: '18:00', food_items: [{ name: 'Cheese Pizza', quantity: '2 slices' }], associated_symptoms: ['severe bloating'] }
    ]
  },
    {
    date: '2024-07-22',
    flatulence: { frequency: 2, severity: 'mild', associated_symptoms: [] },
    bowel_habits: { frequency: 1, consistency: 4, urgency: false, completeness: true },
    food_intake: [
      { time: '09:00', food_items: [{ name: 'Greek Yogurt with berries', quantity: '1 cup' }], associated_symptoms: [] },
      { time: '13:00', food_items: [{ name: 'Grilled Salmon with quinoa', quantity: '1 portion' }], associated_symptoms: [] },
      { time: '19:30', food_items: [{ name: 'Steamed vegetables and Tofu', quantity: '1 plate' }], associated_symptoms: [] }
    ]
  },
];

export default function Home() {
  const [entries, setEntries] = useState<GutHealthEntry[]>(initialEntries);
  const [analysis, setAnalysis] = useState<AnalyzeTriggerFoodsOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const handleFormSubmit = (data: GutHealthFormValues) => {
    const newEntry: GutHealthEntry = {
      ...data,
      date: format(data.date, "yyyy-MM-dd"),
      flatulence: {
        ...data.flatulence,
        associated_symptoms: data.flatulence.associated_symptoms?.split(",").map(s => s.trim()).filter(Boolean) ?? [],
      },
      food_intake: data.food_intake.map(meal => ({
        ...meal,
        associated_symptoms: meal.associated_symptoms?.split(",").map(s => s.trim()).filter(Boolean) ?? [],
      })),
    };
    
    setEntries(prevEntries => [...prevEntries, newEntry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    toast({
      title: "Entry Added",
      description: `Your gut health entry for ${format(data.date, "MMMM d, yyyy")} has been saved.`,
    });
  };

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
      const result = await analyzeTriggerFoods(entries);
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
            <GutHealthForm onSubmit={handleFormSubmit} />
          </div>

          <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <TriggerFoodAnalysis onAnalyze={handleAnalyze} analysis={analysis} isAnalyzing={isAnalyzing} />
              <SymptomsChart entries={entries} />
            </div>
            <EntriesList entries={entries} />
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
