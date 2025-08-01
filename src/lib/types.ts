import type { AnalyzeTriggerFoodsInput } from '@/ai/flows/analyze-trigger-foods';
import type { GutHealthFormValues as FormValues } from './schemas';

export type GutHealthEntry = AnalyzeTriggerFoodsInput[number];
export type GutHealthFormValues = FormValues;
