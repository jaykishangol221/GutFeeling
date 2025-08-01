"use client";

import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { gutHealthFormSchema, type GutHealthFormValues } from "@/lib/schemas";
import { format } from "date-fns";
import { CalendarIcon, PlusCircle, Trash2, Wind, ChevronsRight, Annoyed, Smile, AlertCircle } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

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
  onSubmit: (data: GutHealthFormValues) => void;
}

export default function GutHealthForm({ onSubmit }: GutHealthFormProps) {
  const form = useForm<GutHealthFormValues>({
    resolver: zodResolver(gutHealthFormSchema),
    defaultValues: {
      date: new Date(),
      flatulence: {
        frequency: 0,
        severity: "mild",
        associated_symptoms: "",
      },
      bowel_habits: {
        frequency: 1,
        consistency: 4,
        urgency: false,
        completeness: false,
      },
      food_intake: [
        {
          time: "09:00",
          food_items: [{ name: "", quantity: "" }],
          associated_symptoms: "",
        },
      ],
    },
  });

  const { fields: mealFields, append: appendMeal, remove: removeMeal } = useFieldArray({
    control: form.control,
    name: "food_intake",
  });

  const onFormSubmit = (data: GutHealthFormValues) => {
    onSubmit(data);
    form.reset();
  };
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Log Your Day</CardTitle>
        <CardDescription>Add a new entry to track your gut health.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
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

            <div className="space-y-4 rounded-lg border p-4">
              <h3 className="font-semibold flex items-center gap-2"><Wind className="h-5 w-5 text-primary" />Flatulence</h3>
              <FormField name="flatulence.frequency" control={form.control} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frequency</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
              )}/>
              <FormField name="flatulence.severity" control={form.control} render={({ field }) => (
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
              <FormField name="flatulence.associated_symptoms" control={form.control} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Associated Symptoms</FormLabel>
                    <FormControl><Textarea placeholder="e.g., bloating, pain (comma-separated)" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
              )}/>
            </div>
            
            <div className="space-y-4 rounded-lg border p-4">
              <h3 className="font-semibold flex items-center gap-2"><ChevronsRight className="h-5 w-5 text-primary"/>Bowel Habits</h3>
              <FormField name="bowel_habits.frequency" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Frequency</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )}/>
              <FormField name="bowel_habits.consistency" control={form.control} render={({ field }) => (
                <FormItem>
                  <FormLabel>Consistency (Bristol Stool Scale)</FormLabel>
                   <p className="text-sm text-muted-foreground">{bristolScale[field.value as keyof typeof bristolScale]}</p>
                  <Controller
                    name="bowel_habits.consistency"
                    control={form.control}
                    render={({ field: controllerField }) => (
                      <FormControl>
                        <Slider
                          min={1} max={7} step={1}
                          defaultValue={[controllerField.value]}
                          onValueChange={(vals) => controllerField.onChange(vals[0])}
                        />
                      </FormControl>
                    )}
                  />
                  <FormMessage />
                </FormItem>
              )}/>
              <div className="flex gap-4">
                <FormField name="bowel_habits.urgency" control={form.control} render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Urgency <AlertCircle className="inline h-4 w-4 ml-1"/></FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange}/></FormControl></FormItem>
                )}/>
                <FormField name="bowel_habits.completeness" control={form.control} render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Completeness <Smile className="inline h-4 w-4 ml-1"/></FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange}/></FormControl></FormItem>
                )}/>
              </div>
            </div>

            <div className="space-y-4">
                <h3 className="font-semibold">Food Intake</h3>
                {mealFields.map((meal, mealIndex) => (
                    <div key={meal.id} className="space-y-4 rounded-lg border p-4 relative">
                        <FormField name={`food_intake.${mealIndex}.time`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Meal Time</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        
                        <FoodItemsArray mealIndex={mealIndex} control={form.control} />
                        
                        <FormField name={`food_intake.${mealIndex}.associated_symptoms`} control={form.control} render={({ field }) => (
                          <FormItem><FormLabel>Symptoms after Meal</FormLabel><FormControl><Textarea placeholder="e.g., bloating, gas (comma-separated)" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        
                        <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeMeal(mealIndex)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </div>
                ))}
                 <Button type="button" variant="outline" size="sm" onClick={() => appendMeal({ time: '', food_items: [{ name: '', quantity: '' }], associated_symptoms: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Meal
                </Button>
            </div>
            
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90">Add Entry</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

function FoodItemsArray({ mealIndex, control }: { mealIndex: number; control: any }) {
    const { fields, append, remove } = useFieldArray({
        control,
        name: `food_intake.${mealIndex}.food_items`,
    });

    return (
        <div className="space-y-2">
            <FormLabel>Food Items</FormLabel>
            {fields.map((item, itemIndex) => (
                <div key={item.id} className="flex items-center gap-2">
                    <FormField name={`food_intake.${mealIndex}.food_items.${itemIndex}.name`} control={control} render={({ field }) => (
                        <FormItem className="flex-1"><FormControl><Input placeholder="Food name" {...field}/></FormControl><FormMessage/></FormItem>
                    )}/>
                    <FormField name={`food_intake.${mealIndex}.food_items.${itemIndex}.quantity`} control={control} render={({ field }) => (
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
