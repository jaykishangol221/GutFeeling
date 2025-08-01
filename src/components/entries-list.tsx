"use client";

import { NotebookText, Wind, ChevronsRight, Utensils } from "lucide-react";
import { format, parseISO } from "date-fns";
import type { GutHealthEntry } from "@/lib/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface EntriesListProps {
  entries: GutHealthEntry[];
}

export default function EntriesList({ entries }: EntriesListProps) {
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <NotebookText className="h-6 w-6 text-primary" />
          Your Journal
        </CardTitle>
        <CardDescription>Review your past entries.</CardDescription>
      </CardHeader>
      <CardContent>
        {sortedEntries.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {sortedEntries.map((entry) => (
              <AccordionItem value={entry.date} key={entry.date}>
                <AccordionTrigger>
                  {format(parseISO(entry.date), "MMMM d, yyyy")}
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-2"><Wind className="h-4 w-4 text-muted-foreground"/>Flatulence</h4>
                    <p className="text-sm text-muted-foreground">
                      Frequency: {entry.flatulence.frequency} | Severity:{" "}
                      <Badge variant="secondary">{entry.flatulence.severity}</Badge>
                    </p>
                    {entry.flatulence.associated_symptoms.length > 0 && (
                        <p className="text-sm text-muted-foreground">Symptoms: {entry.flatulence.associated_symptoms.join(', ')}</p>
                    )}
                  </div>

                  <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-2"><ChevronsRight className="h-4 w-4 text-muted-foreground"/>Bowel Habits</h4>
                    <p className="text-sm text-muted-foreground">
                      Frequency: {entry.bowel_habits.frequency} | Consistency: {entry.bowel_habits.consistency} | Urgency: {entry.bowel_habits.urgency ? "Yes" : "No"} | Completeness: {entry.bowel_habits.completeness ? "Yes" : "No"}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-2"><Utensils className="h-4 w-4 text-muted-foreground"/>Food Intake</h4>
                    <ul className="space-y-2">
                        {entry.food_intake.map((meal, i) => (
                            <li key={i} className="text-sm text-muted-foreground border-l-2 border-primary/50 pl-3">
                                <p className="font-medium text-foreground">{meal.time}</p>
                                <p>{meal.food_items.map(f => `${f.name} (${f.quantity})`).join(', ')}</p>
                                {meal.associated_symptoms.length > 0 && (
                                    <p>Symptoms: <span className="text-destructive/80">{meal.associated_symptoms.join(', ')}</span></p>
                                )}
                            </li>
                        ))}
                    </ul>
                  </div>

                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">
            No entries yet. Add your first log to start tracking.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
