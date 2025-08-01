
"use client";

import * as React from 'react';
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { foodIntakeSchema, bowelHabitsSchema, flatulenceSchema } from "@/lib/schemas";
import type { FoodIntake, BowelHabits, Flatulence } from "@/lib/types";
import { format } from "date-fns";
import { CalendarIcon, PlusCircle, Trash2, Wind, ChevronsRight, Smile, AlertCircle, Utensils, Camera } from "lucide-react";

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
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group';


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
  isSubmitting?: boolean;
}

const getCurrentTimeParts = () => {
    const now = new Date();
    const currentHour = parseInt(format(now, 'hh'));
    const currentMinute = Math.floor(now.getMinutes() / 5) * 5; // Round down to nearest 5
    const currentPeriod = format(now, 'a').toLowerCase() as 'am' | 'pm';
    return { hour: currentHour, minute: currentMinute, period: currentPeriod };
};

const formatTimeForDB = (hour: number, minute: number, period: 'am' | 'pm') => {
    let militaryHour = hour;
    if (period === 'pm' && hour < 12) {
        militaryHour += 12;
    }
    if (period === 'am' && hour === 12) {
        militaryHour = 0;
    }
    return `${String(militaryHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
};

export default function GutHealthForm({ onSubmit, isSubmitting }: GutHealthFormProps) {
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const { hour, minute, period } = isClient ? getCurrentTimeParts() : { hour: 12, minute: 0, period: 'pm' as 'am'|'pm' };

  const foodForm = useForm<FoodIntake>({
    resolver: zodResolver(foodIntakeSchema),
    defaultValues: { type: 'food', date: undefined, time: formatTimeForDB(hour, minute, period), food_items: [{ name: "", quantity: "" }], associated_symptoms: "" },
  });

  const bowelForm = useForm<BowelHabits>({
    resolver: zodResolver(bowelHabitsSchema),
    defaultValues: { type: 'bowel', date: undefined, time: formatTimeForDB(hour, minute, period), consistency: 4, urgency: false, completeness: false },
  });
  
  const flatulenceForm = useForm<Flatulence>({
    resolver: zodResolver(flatulenceSchema),
    defaultValues: { type: 'flatulence', date: undefined, time: formatTimeForDB(hour, minute, period), severity: "mild", associated_symptoms: "" },
  });

  React.useEffect(() => {
    if (isClient) {
      const now = new Date();
      const { hour, minute, period } = getCurrentTimeParts();
      const formattedTime = formatTimeForDB(hour, minute, period);
      foodForm.reset({ type: 'food', date: now, time: formattedTime, food_items: [{ name: "", quantity: "" }], associated_symptoms: "" });
      bowelForm.reset({ type: 'bowel', date: now, time: formattedTime, consistency: 4, urgency: false, completeness: false });
      flatulenceForm.reset({ type: 'flatulence', date: now, time: formattedTime, severity: "mild", associated_symptoms: "" });
    }
  }, [isClient, foodForm, bowelForm, flatulenceForm]);

  const handleFoodSubmit = (data: FoodIntake) => {
    onSubmit(data);
    const { hour, minute, period } = getCurrentTimeParts();
    foodForm.reset({ type: 'food', date: new Date(), time: formatTimeForDB(hour, minute, period), food_items: [{ name: "", quantity: "" }], associated_symptoms: "" });
  }
  const handleBowelSubmit = (data: BowelHabits) => {
    onSubmit(data);
    const { hour, minute, period } = getCurrentTimeParts();
    bowelForm.reset({ type: 'bowel', date: new Date(), time: formatTimeForDB(hour, minute, period), consistency: 4, urgency: false, completeness: false });
  }
  const handleFlatulenceSubmit = (data: Flatulence) => {
    onSubmit(data);
    const { hour, minute, period } = getCurrentTimeParts();
    flatulenceForm.reset({ type: 'flatulence', date: new Date(), time: formatTimeForDB(hour, minute, period), severity: "mild", associated_symptoms: "" });
  }

  if (!isClient) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Log Your Day</CardTitle>
          <CardDescription>Add a new entry to track your gut health.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="pt-4 space-y-6">
            <div className="flex gap-4 items-end">
              <div className="flex flex-col flex-1 space-y-2">
                <div className="h-6 w-1/4 bg-muted rounded-md animate-pulse"></div>
                <div className="h-10 w-full bg-muted rounded-md animate-pulse"></div>
              </div>
              <div className="flex-1 space-y-2">
                <div className="h-6 w-1/4 bg-muted rounded-md animate-pulse"></div>
                <div className="h-10 w-full bg-muted rounded-md animate-pulse"></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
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
                <SharedDateAndTimeFields form={foodForm} />
                <FoodItemsArray control={foodForm.control} />
                <FormField control={foodForm.control} name="associated_symptoms" render={({ field }) => (
                  <FormItem><FormLabel>Symptoms after Meal</FormLabel><FormControl><Textarea placeholder="e.g., bloating, gas (comma-separated)" {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <FormField
                  control={foodForm.control}
                  name="photo"
                  render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Camera /> Meal Photo (Optional)</FormLabel>
                      <FormControl>
                        <Input type="file" accept="image/*" onChange={(e) => onChange(e.target.files)} {...rest} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isSubmitting} className="w-full bg-accent hover:bg-accent/90">
                  {isSubmitting ? 'Adding...' : 'Add Food Entry'}
                </Button>
              </form>
            </Form>
          </TabsContent>
          
          <TabsContent value="bowel">
            <Form {...bowelForm}>
              <form onSubmit={bowelForm.handleSubmit(handleBowelSubmit)} className="space-y-6 pt-4">
                <SharedDateAndTimeFields form={bowelForm} />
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
                <Button type="submit" disabled={isSubmitting} className="w-full bg-accent hover:bg-accent/90">Add Bowel Entry</Button>
              </form>
            </Form>
          </TabsContent>

          <TabsContent value="flatulence">
             <Form {...flatulenceForm}>
              <form onSubmit={flatulenceForm.handleSubmit(handleFlatulenceSubmit)} className="space-y-6 pt-4">
                <SharedDateAndTimeFields form={flatulenceForm} />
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
                <Button type="submit" disabled={isSubmitting} className="w-full bg-accent hover:bg-accent/90">Add Flatulence Entry</Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function SharedDateAndTimeFields({ form }: { form: any }) {
    const { control, watch, setValue } = form;
    const [hour, setHour] = React.useState(getCurrentTimeParts().hour);
    const [minute, setMinute] = React.useState(getCurrentTimeParts().minute);
    const [period, setPeriod] = React.useState<'am' | 'pm'>(getCurrentTimeParts().period);

    React.useEffect(() => {
        setValue('time', formatTimeForDB(hour, minute, period));
    }, [hour, minute, period, setValue]);

    return (
        <div className="flex gap-4 items-end">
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
            <div className="flex-1">
                <FormLabel>Time</FormLabel>
                <div className="flex gap-1">
                    <Select value={String(hour)} onValueChange={(val) => setHour(parseInt(val))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {[...Array(12).keys()].map(i => <SelectItem key={i+1} value={String(i+1)}>{i+1}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Select value={String(minute).padStart(2, '0')} onValueChange={(val) => setMinute(parseInt(val))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                             {[...Array(12).keys()].map(i => <SelectItem key={i*5} value={String(i*5).padStart(2,'0')}>{String(i*5).padStart(2, '0')}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <ToggleGroup type="single" value={period} onValueChange={(val: 'am' | 'pm') => val && setPeriod(val)} className="gap-1">
                        <ToggleGroupItem value="am" className="p-2">AM</ToggleGroupItem>
                        <ToggleGroupItem value="pm" className="p-2">PM</ToggleGroupItem>
                    </ToggleGroup>
                </div>
            </div>
        </div>
    )
}

function FoodItemsArray({ control }: { control: any }) {
    const { fields, append, remove } = useFieldArray({
        control,
        name: "food_items",
    });

    return (
        <div className="space-y-4">
            <FormLabel>Food Items</FormLabel>
            <div className="space-y-2">
                {fields.map((item, itemIndex) => (
                    <div key={item.id} className="flex items-start gap-2">
                        <div className="flex-1 space-y-1">
                            <FormField name={`food_items.${itemIndex}.name`} control={control} render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input placeholder="Food name" {...field} />
                                    </FormControl>
                                    <FormMessage/>
                                </FormItem>
                            )}/>
                        </div>
                         <div className="flex-1 space-y-1">
                            <FormField name={`food_items.${itemIndex}.quantity`} control={control} render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input placeholder="Quantity" {...field}/>
                                    </FormControl>
                                    <FormMessage/>
                                </FormItem>
                            )}/>
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(itemIndex)} className="mt-1"><Trash2 className="h-4 w-4"/></Button>
                    </div>
                ))}
            </div>
            <Button type="button" variant="link" size="sm" onClick={() => append({ name: '', quantity: '' })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Item
            </Button>
        </div>
    );
}

    

    