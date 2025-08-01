"use client";

import { Bot, Lightbulb } from "lucide-react";
import type { AnalyzeTriggerFoodsOutput } from "@/ai/flows/analyze-trigger-foods";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";

interface TriggerFoodAnalysisProps {
  onAnalyze: () => void;
  analysis: AnalyzeTriggerFoodsOutput | null;
  isAnalyzing: boolean;
}

export default function TriggerFoodAnalysis({
  onAnalyze,
  analysis,
  isAnalyzing,
}: TriggerFoodAnalysisProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-primary" />
          AI Insights
        </CardTitle>
        <CardDescription>
          Discover potential trigger foods with AI.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={onAnalyze} disabled={isAnalyzing} className="w-full bg-accent hover:bg-accent/90">
          {isAnalyzing ? "Analyzing..." : "Analyze My Data"}
        </Button>

        <div className="min-h-[150px]">
          {isAnalyzing ? (
            <div className="space-y-2 pt-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
          ) : analysis ? (
            analysis.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {analysis.map((item, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger>
                    <div className="flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      {item.foodItem}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>{item.reasoning}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            ) : (
                <div className="text-center py-8">
                    <p className="text-sm text-muted-foreground">No significant trigger foods found based on the current data.</p>
                </div>
            )
          ) : (
            <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">Click "Analyze" to get insights on your gut health.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
