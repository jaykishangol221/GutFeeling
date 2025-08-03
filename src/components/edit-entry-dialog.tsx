
"use client";

import * as React from 'react';
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { foodIntakeSchema, bowelHabitsSchema, flatulenceSchema, editEntrySchema } from "@/lib/schemas";
import type { Entry } from "@/lib/types";
import { format } from "date-fns";
import { CalendarIcon, PlusCircle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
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

interface EditEntryDialogProps {
    entry: Entry;
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Entry) => void;
}

export default function EditEntryDialog({ entry, isOpen, onClose, onSave }: EditEntryDialogProps) {
    const getSchema = (type: Entry['type']) => {
        switch(type) {
            case 'food': return foodIntakeSchema;
            case 'bowel': return bowelHabitsSchema;
            case 'flatulence': return flatulenceSchema;
            default: return editEntrySchema; // Fallback, though should not be hit
        }
    }
    
    const form = useForm<Entry>({
        resolver: zodResolver(getSchema(entry.type)),
        // It's important to NOT set defaultValues here,
        // as we will reset the form inside useEffect when the entry prop changes.
    });

    const { control, watch, setValue, reset } = form;

    // This useEffect is crucial. It listens for changes to the specific `entry` being edited.
    // When a new entry is selected, it completely resets the form with the new entry's data,
    // ensuring no state from a previous edit "leaks" into the current one.
    React.useEffect(() => {
        if (isOpen && entry) {
            let symptomsString: string | undefined = undefined;
            // Only convert symptoms to string if they exist on the entry
            if ('associated_symptoms' in entry && entry.associated_symptoms) {
                symptomsString = Array.isArray(entry.associated_symptoms)
                    ? entry.associated_symptoms.join(', ')
                    : entry.associated_symptoms;
            }
            
            reset({
                ...entry,
                date: entry.date, // This is now a correct Date object from page.tsx
                time: 'time' in entry ? entry.time : '00:00',
                associated_symptoms: symptomsString,
            });
        }
    }, [entry, isOpen, reset]);
    
    const onSubmit = (data: Entry) => {
        const finalData = {
            ...entry, // This includes the original id and type
            ...data,  // This includes the form's edited values
        };
        onSave(finalData);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Entry</DialogTitle>
                    <DialogDescription>
                        Make changes to your journal entry.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <SharedDateAndTimeFields form={form} />

                            {entry.type === 'food' && <FoodFields form={form as any} />}
                            {entry.type === 'bowel' && <BowelFields form={form as any} />}
                            {entry.type === 'flatulence' && <FlatulenceFields form={form as any} />}

                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                                <Button type="submit">Save Changes</Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </div>
            </DialogContent>
        </Dialog>
    )
}

function SharedDateAndTimeFields({ form }: { form: any }) {
    const { control, watch, setValue } = form;
    
    const timeValue = watch('time'); 
    
    const timeParts = React.useMemo(() => {
        if (!timeValue || !timeValue.includes(':')) return { hour: 12, minute: 0, period: 'pm' as 'am' | 'pm'};
        const [h, m] = timeValue.split(':').map(Number);
        const currentPeriod = h >= 12 ? 'pm' : 'am';
        let currentHour = h % 12;
        if (currentHour === 0) currentHour = 12; // 0h or 12h should be 12 for the dropdown
        return { hour: currentHour, minute: m, period: currentPeriod as 'am' | 'pm' };
    }, [timeValue]);

    const [hour, setHour] = React.useState(timeParts.hour);
    const [minute, setMinute] = React.useState(timeParts.minute);
    const [period, setPeriod] = React.useState<'am' | 'pm'>(timeParts.period);

    React.useEffect(() => {
        setHour(timeParts.hour);
        setMinute(timeParts.minute);
        setPeriod(timeParts.period);
    }, [timeParts]);


    const handleTimeChange = (type: 'hour' | 'minute' | 'period', value: number | 'am' | 'pm') => {
        let newHour = hour;
        let newMinute = minute;
        let newPeriod = period;

        if (type === 'hour') {
            newHour = value as number;
            setHour(newHour);
        }
        if (type === 'minute') {
            newMinute = value as number;
            setMinute(newMinute);
        }
        if (type === 'period') {
            newPeriod = value as 'am' | 'pm';
            setPeriod(newPeriod);
        }
        
        let militaryHour = newHour;
        if (newPeriod === 'pm' && newHour < 12) {
            militaryHour += 12;
        } else if (newPeriod === 'am' && newHour === 12) { // 12 AM is 00 hours
            militaryHour = 0;
        }
        setValue('time', `${String(militaryHour).padStart(2, '0')}:${String(newMinute).padStart(2, '0')}`, { shouldValidate: true, shouldDirty: true });
    };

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
                        onSelect={(date) => field.onChange(date)}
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
                    <Select value={String(hour)} onValueChange={(val) => handleTimeChange('hour', parseInt(val))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {[...Array(12).keys()].map(i => <SelectItem key={i+1} value={String(i+1)}>{i+1}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Select value={String(minute).padStart(2, '0')} onValueChange={(val) => handleTimeChange('minute', parseInt(val))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                             {[...Array(12).keys()].map(i => <SelectItem key={i*5} value={String(i*5).padStart(2,'0')}>{String(i*5).padStart(2, '0')}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <ToggleGroup type="single" value={period} onValueChange={(val: 'am' | 'pm') => val && handleTimeChange('period', val)} className="gap-1">
                        <ToggleGroupItem value="am" className="p-2">AM</ToggleGroupItem>
                        <ToggleGroupItem value="pm" className="p-2">PM</ToggleGroupItem>
                    </ToggleGroup>
                </div>
            </div>
        </div>
    )
}

function FoodFields({ form }: { form: any }) {
    return (
        <>
            <FoodItemsArray control={form.control} />
            <FormField control={form.control} name="associated_symptoms" render={({ field }) => (
              <FormItem><FormLabel>Symptoms after Meal</FormLabel><FormControl><Textarea placeholder="e.g., bloating, gas (comma-separated)" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
            )}/>
        </>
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

function BowelFields({ form }: { form: any }) {
    const { control, watch } = form;
    const consistencyValue = watch('consistency');

    return (
        <>
            <FormField control={control} name="consistency" render={({ field }) => (
              <FormItem>
                <FormLabel>Consistency (Bristol Stool Scale)</FormLabel>
                <p className="text-sm text-muted-foreground">{bristolScale[consistencyValue as keyof typeof bristolScale]}</p>
                <FormControl>
                  <Slider min={1} max={7} step={1} value={[field.value]} onValueChange={(vals) => field.onChange(vals[0])} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <div className="flex gap-4">
              <FormField control={control} name="urgency" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Urgency</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange}/></FormControl></FormItem>
              )}/>
              <FormField control={control} name="completeness" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm flex-1"><div className="space-y-0.5"><FormLabel>Completeness</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange}/></FormControl></FormItem>
              )}/>
            </div>
        </>
    )
}

function FlatulenceFields({ form }: { form: any }) {
    return (
        <>
            <FormField control={form.control} name="severity" render={({ field }) => (
              <FormItem>
                <FormLabel>Severity</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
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
            <FormField control={form.control} name="associated_symptoms" render={({ field }) => (
                <FormItem>
                  <FormLabel>Associated Symptoms</FormLabel>
                  <FormControl><Textarea placeholder="e.g., bloating, pain (comma-separated)" {...field} value={field.value ?? ''} /></FormControl>
                  <FormMessage />
                </FormItem>
            )}/>
        </>
    )
}
