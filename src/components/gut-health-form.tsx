"use client";

import * as React from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { foodIntakeSchema, bowelHabitsSchema, flatulenceSchema } from "@/lib/schemas";
import type { FoodIntake, BowelHabits, Flatulence } from "@/lib/types";
import { format } from "date-fns";
import { CalendarIcon, PlusCircle, Trash2, Wind, ChevronsRight, Smile, AlertCircle, Utensils, Loader2 } from "lucide-react";
import { useState, useCallback } from "react";
import { useDebounce } from "use-debounce";

import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { suggestFood } from "@/ai/flows/suggest-food";


const bristolScale = {
  1: "Type 1: Separate hard lumps, like nuts (hard to pass)",
  2: "Type 2: Sausage-shaped, but lumpy",
  3: "Type 3: Like a sausage but with cracks on its surface",
  4: "Type 4: Like a sausage or snake, smooth and soft",
  5: "Type 5: Soft blobs with clear-cut edges (passed easily)",
  6: "Type 6: Fluffy pieces with ragged edges, a mushy stool",
  7: "Type 7: Watery, no solid pieces, entirely liquid",
};

interface GutHealthFormProps {
  onSubmit: (data: FoodIntake | BowelHabits | Flatulence) => void;
}

export default function GutHealthForm({ onSubmit }: GutHealthFormProps) {
  
  const foodForm = useForm<FoodIntake>({
    resolver: zodResolver(foodIntakeSchema),
    defaultValues: { type: 'food', date: new Date(), time: format(new Date(), 'HH:mm'), food_items: [{ name: "", quantity: "" }], associated_symptoms: "" },
  });

  const bowelForm = useForm<BowelHabits>({
    resolver: zodResolver(bowelHabitsSchema),
    defaultValues: { type: 'bowel', date: new Date(), time: format(new Date(), 'HH:mm'), consistency: 4, urgency: false, completeness: false },
  });
  
  const flatulenceForm = useForm<Flatulence>({
    resolver: zodResolver(flatulenceSchema),
    defaultValues: { type: 'flatulence', date: new Date(), time: format(new Date(), 'HH:mm'), severity: "mild", associated_symptoms: "" },
  });

  const handleFoodSubmit = (data: FoodIntake) => {
    onSubmit(data);
    foodForm.reset({ type: 'food', date: new Date(), time: format(new Date(), 'HH:mm'), food_items: [{ name: "", quantity: "" }], associated_symptoms: "" });
  }
  const handleBowelSubmit = (data: BowelHabits) => {
    onSubmit(data);
    bowelForm.reset({ type: 'bowel', date: new Date(), time: format(new Date(), 'HH:mm'), consistency: 4, urgency: false, completeness: false });
  }
  const handleFlatulenceSubmit = (data: Flatulence) => {
    onSubmit(data);
    flatulenceForm.reset({ type: 'flatulence', date: new Date(), time: format(new Date(), 'HH:mm'), severity: "mild", associated_symptoms: "" });
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Log Your Day</CardTitle>
        <CardDescription>Add a new entry to track your gut health.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="food" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="food"><Utensils className="mr-2"/>Food</TabsTrigger>
            <TabsTrigger value="bowel"><ChevronsRight className="mr-2"/>Bowel</TabsTrigger>
            <TabsTrigger value="flatulence"><Wind className="mr-2"/>Gas</TabsTrigger>
          </TabsList>
          
          <TabsContent value="food">
            <Form {...foodForm}>
              <form onSubmit={foodForm.handleSubmit(handleFoodSubmit)} className="space-y-6 pt-4">
                <SharedDateAndTimeFields control={foodForm.control} />
                <FoodItemsArray control={foodForm.control} setValue={foodForm.setValue}/>
                <FormField control={foodForm.control} name="associated_symptoms" render={({ field }) => (
                  <FormItem><FormLabel>Symptoms after Meal</FormLabel><FormControl><Textarea placeholder="e.g., bloating, gas (comma-separated)" {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <Button type="submit" className="w-full bg-accent hover:bg-accent/90">Add Food Entry</Button>
              </form>
            </Form>
          </TabsContent>
          
          <TabsContent value="bowel">
            <Form {...bowelForm}>
              <form onSubmit={bowelForm.handleSubmit(handleBowelSubmit)} className="space-y-6 pt-4">
                <SharedDateAndTimeFields control={bowelForm.control} />
                <FormField control={bowelForm.control} name="consistency" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Consistency (Bristol Stool Scale)</FormLabel>
                    <p className="text-sm text-muted-foreground">{bristolScale[field.value as keyof typeof bristolScale]}</p>
                    <FormControl>
                      <Slider min={1} max={7} step={1} defaultValue={[field.value]} onValueChange={(vals) => field.onChange(vals[0])} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <div className="flex gap-4">
                  <FormField control={bowelForm.control} name="urgency" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Urgency <AlertCircle className="inline h-4 w-4 ml-1"/></FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange}/></FormControl></FormItem>
                  )}/>
                  <FormField control={bowelForm.control} name="completeness" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Completeness <Smile className="inline h-4 w-4 ml-1"/></FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange}/></FormControl></FormItem>
                  )}/>
                </div>
                <Button type="submit" className="w-full bg-accent hover:bg-accent/90">Add Bowel Entry</Button>
              </form>
            </Form>
          </TabsContent>

          <TabsContent value="flatulence">
             <Form {...flatulenceForm}>
              <form onSubmit={flatulenceForm.handleSubmit(handleFlatulenceSubmit)} className="space-y-6 pt-4">
                <SharedDateAndTimeFields control={flatulenceForm.control} />
                <FormField control={flatulenceForm.control} name="severity" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Severity</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select severity" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="mild">Mild</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="severe">Severe</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={flatulenceForm.control} name="associated_symptoms" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Associated Symptoms</FormLabel>
                      <FormControl><Textarea placeholder="e.g., bloating, pain (comma-separated)" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                )}/>
                <Button type="submit" className="w-full bg-accent hover:bg-accent/90">Add Flatulence Entry</Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function SharedDateAndTimeFields({ control }: { control: any }) {
    return (
        <div className="flex gap-4">
            <FormField
              control={control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col flex-1">
                  <FormLabel>Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
                name="time"
                control={control}
                render={({ field }) => (
                    <FormItem className="flex-1"><FormLabel>Time</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                )}
            />
        </div>
    )
}

function FoodItemInput({
  field,
  itemIndex,
  setValue,
}: {
  field: any;
  itemIndex: number;
  setValue: any;
}) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [debouncedSearchTerm] = useDebounce(field.value, 300);

  const fetchSuggestions = useCallback(async (term: string) => {
    if (term.length < 2) {
      setSuggestions([]);
      setPopoverOpen(false);
      return;
    }
    setIsLoading(true);
    try {
      const result = await suggestFood(term);
      setSuggestions(result);
      setPopoverOpen(result.length > 0);
    } catch (error) {
      console.error("Failed to fetch food suggestions:", error);
      setSuggestions([]);
      setPopoverOpen(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchSuggestions(debouncedSearchTerm);
  }, [debouncedSearchTerm, fetchSuggestions]);

  const handleSuggestionClick = (suggestion: string) => {
    setValue(`food_items.${itemIndex}.name`, suggestion, { shouldValidate: true });
    setSuggestions([]);
    setPopoverOpen(false);
  };

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <div className="relative flex-1">
          <FormControl>
            <Input placeholder="Food name" {...field} />
          </FormControl>
          {isLoading && <Loader2 className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />}
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <div className="flex flex-col">
          {suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              variant="ghost"
              className="justify-start"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}


function FoodItemsArray({ control, setValue }: { control: any, setValue: any }) {
    const { fields, append, remove } = useFieldArray({
        control,
        name: "food_items",
    });

    return (
        <div className="space-y-2">
            <FormLabel>Food Items</FormLabel>
            {fields.map((item, itemIndex) => (
                <div key={item.id} className="flex items-center gap-2">
                    <FormField name={`food_items.${itemIndex}.name`} control={control} render={({ field }) => (
                        <FormItem className="flex-1">
                          <FoodItemInput field={field} itemIndex={itemIndex} setValue={setValue} />
                          <FormMessage/>
                        </FormItem>
                    )}/>
                    <FormField name={`food_items.${itemIndex}.quantity`} control={control} render={({ field }) => (
                        <FormItem className="flex-1"><FormControl><Input placeholder="Quantity" {...field}/></FormControl><FormMessage/></FormItem>
                    )}/>
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(itemIndex)}><Trash2 className="h-4 w-4"/></Button>
                </div>
            ))}
            <Button type="button" variant="link" size="sm" onClick={() => append({ name: '', quantity: '' })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Item
            </Button>
        </div>
    );
}
