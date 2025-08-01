"use client";

import { NotebookText, Wind, ChevronsRight, Utensils, Clock, Camera } from "lucide-react";
import { format, parseISO } from "date-fns";
import type { Entry } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

interface EntriesListProps {
  entries: Entry[];
}

const EntryIcon = ({ type }: { type: Entry['type'] }) => {
  switch (type) {
    case 'food':
      return <Utensils className="h-5 w-5 text-amber-600" />;
    case 'bowel':
      return <ChevronsRight className="h-5 w-5 text-cyan-600" />;
    case 'flatulence':
      return <Wind className="h-5 w-5 text-indigo-500" />;
    default:
      return null;
  }
};

const EntryDetails = ({ entry }: { entry: Entry }) => {
    switch (entry.type) {
        case 'food':
            return (
                <div className="space-y-2">
                    <p>{entry.food_items.map(f => `${f.name} (${f.quantity})`).join(', ')}</p>
                    {entry.associated_symptoms && entry.associated_symptoms.length > 0 && (
                        <p>Symptoms: <span className="text-destructive/80">{entry.associated_symptoms}</span></p>
                    )}
                    {entry.photo_url && (
                        <div className="mt-2">
                            <a href={entry.photo_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline">
                                <Camera className="h-4 w-4" /> View Meal Photo
                            </a>
                        </div>
                    )}
                </div>
            );
        case 'bowel':
            return (
                 <p>
                    Consistency: {entry.consistency} | Urgency: {entry.urgency ? "Yes" : "No"} | Completeness: {entry.completeness ? "Yes" : "No"}
                </p>
            );
        case 'flatulence':
            return (
                <div>
                    <div>
                        Severity: <Badge variant="secondary">{entry.severity}</Badge>
                    </div>
                    {entry.associated_symptoms && entry.associated_symptoms.length > 0 && (
                        <p>Symptoms: <span className="text-destructive/80">{entry.associated_symptoms}</span></p>
                    )}
                </div>
            );
        default:
            return null;
    }
}


export default function EntriesList({ entries }: EntriesListProps) {
  const sortedEntries = [...entries].sort((a, b) => {
    const dateComp = new Date(b.date).getTime() - new Date(a.date).getTime();
    if (dateComp !== 0) return dateComp;
    // @ts-ignore
    return b.time.localeCompare(a.time);
  });

  const groupedEntries: Record<string, Entry[]> = sortedEntries.reduce((acc, entry) => {
    const date = format(new Date(entry.date), "yyyy-MM-dd");
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(entry);
    return acc;
  }, {} as Record<string, Entry[]>);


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
        {Object.keys(groupedEntries).length > 0 ? (
          <div className="space-y-6">
            {Object.entries(groupedEntries).map(([date, entriesOnDate]) => (
                <div key={date}>
                    <h3 className="text-lg font-semibold mb-2 sticky top-0 bg-card/90 py-2 backdrop-blur-sm">{format(parseISO(date), "MMMM d, yyyy")}</h3>
                    <ul className="space-y-3 border-l-2 border-border ml-2 pl-4">
                        {entriesOnDate.map((entry, index) => (
                           <li key={index} className="flex gap-4">
                             <div className="flex flex-col items-center">
                                <EntryIcon type={entry.type}/>
                             </div>
                             <div className="flex-grow">
                                <p className="font-semibold flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground"/>{entry.time}</p>
                                <div className="text-sm text-muted-foreground">
                                    <EntryDetails entry={entry} />
                                </div>
                             </div>
                           </li>
                        ))}
                    </ul>
                </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">
            No entries yet. Add your first log to start tracking.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
