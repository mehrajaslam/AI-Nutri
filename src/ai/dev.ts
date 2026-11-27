'use client';
import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-food-from-image.ts';
import '@/ai/flows/classify-multiple-food-images.ts';
import '@/ai/flows/get-healthier-alternative-suggestions.ts';
import '@/ai/flows/check-food-suitability.ts';
