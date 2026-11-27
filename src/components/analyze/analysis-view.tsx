'use client';

import { useState } from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { classifyMultipleFoodImages } from '@/ai/flows/classify-multiple-food-images';
import { getHealthierAlternativeSuggestions } from '@/ai/flows/get-healthier-alternative-suggestions';
import { checkFoodSuitability } from '@/ai/flows/check-food-suitability';
import type {
  NutritionalInfo,
  HealthierAlternative,
  FoodSuitability,
} from '@/types';
import { Barcode, Image as ImageIcon, Loader2, Search, UploadCloud, Info } from 'lucide-react';
import Image from 'next/image';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';

const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        const err = new Error('Failed to encode file as data URI.');
        console.error(err);
        reject(err);
      }
    };
    reader.onerror = () => {
      const err = reader.error ?? new Error('Failed to read selected file.');
      console.error('FileReader error:', err);
      reject(err);
    };
  });

export function AnalysisView() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [age, setAge] = useState<number | ''>('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<NutritionalInfo | null>(
    null
  );
  const [alternatives, setAlternatives] =
    useState<HealthierAlternative | null>(null);
  const [suitability, setSuitability] = useState<FoodSuitability | null>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setAnalysisResult(null);
      setAlternatives(null);
      setSuitability(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      toast({
        title: 'No file selected',
        description: 'Please select an image to analyze.',
        variant: 'destructive',
      });
      return;
    }
    if (!age) {
      toast({
        title: 'Age not provided',
        description: 'Please enter an age for suitability analysis.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setAnalysisResult(null);
    setAlternatives(null);
    setSuitability(null);

    try {
      const dataUri = await toBase64(selectedFile);
      const classificationResult = await classifyMultipleFoodImages([dataUri]);
      
      if (!classificationResult || classificationResult.length === 0) {
        throw new Error('Could not analyze the image.');
      }
      
      const foodInfo = classificationResult[0];
      setAnalysisResult(foodInfo);

      // Fetch alternatives and suitability in parallel
      const [alternativeSuggestions, suitabilityResult] = await Promise.all([
        getHealthierAlternativeSuggestions({
          foodItemName: foodInfo.foodItem,
          calories: foodInfo.calories,
          carbohydrates: foodInfo.carbohydrates,
          proteins: foodInfo.proteins,
          fats: foodInfo.fats,
          fiber: foodInfo.fiber,
          sugars: foodInfo.sugars,
          dietaryGoals: 'general health',
        }),
        checkFoodSuitability({
          foodItemName: foodInfo.foodItem,
          calories: foodInfo.calories,
          carbohydrates: foodInfo.carbohydrates,
          proteins: foodInfo.proteins,
          fats: foodInfo.fats,
          sugars: foodInfo.sugars,
          age: age as number,
        })
      ]);
      
      setAlternatives(alternativeSuggestions);
      setSuitability(suitabilityResult);

    } catch (error) {
      console.error('Food analysis error:', error);
      toast({
        title: 'Analysis Failed',
        description:
          error instanceof Error ? error.message : 'An unknown error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getSuitabilityBadgeVariant = (suitability?: string) => {
    switch (suitability) {
      case 'Excellent':
        return 'default';
      case 'Good':
        return 'secondary';
      case 'With Moderation':
        return 'outline';
      case 'Not Recommended':
        return 'destructive';
      default:
        return 'outline';
    }
  }

  return (
    <Tabs defaultValue="photo" className="w-full">
      <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto">
        <TabsTrigger value="photo"><ImageIcon className="mr-2 h-4 w-4" />Photo</TabsTrigger>
        <TabsTrigger value="search"><Search className="mr-2 h-4 w-4" />Search</TabsTrigger>
        <TabsTrigger value="barcode"><Barcode className="mr-2 h-4 w-4" />Barcode</TabsTrigger>
      </TabsList>

      <TabsContent value="photo">
        <Card className="max-w-4xl mx-auto mt-6 bg-card/30 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Analyze Food from Photo</CardTitle>
            <CardDescription>
              Upload a picture of your meal, and our AI will do the rest.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col items-center justify-center w-full">
                <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer border-border hover:bg-muted/50">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {preview ? (
                           <Image src={preview} alt="Selected food" width={200} height={200} className="object-cover rounded-md max-h-56" />
                        ) : (
                          <>
                            <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold text-primary">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-muted-foreground">PNG, JPG or WEBP (MAX. 800x400px)</p>
                          </>
                        )}
                    </div>
                    <Input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              </div>
              <div className='space-y-4'>
                <Label htmlFor="age">Age</Label>
                <Input 
                  id="age" 
                  type="number" 
                  placeholder="Enter your age for suitability analysis" 
                  value={age} 
                  onChange={(e) => setAge(e.target.value === '' ? '' : parseInt(e.target.value))} 
                />
              </div>
            </div>

            <Button onClick={handleAnalyze} disabled={isLoading || !selectedFile} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Analyze'
              )}
            </Button>

            {isLoading && (
              <div className="space-y-4 animate-pulse">
                <div className="h-8 bg-muted rounded w-1/3"></div>
                <div className="h-24 bg-muted rounded w-full"></div>
                <div className="h-8 bg-muted rounded w-1/4"></div>
                <div className="h-32 bg-muted rounded w-full"></div>
              </div>
            )}
            
            {analysisResult && (
              <Card>
                <CardHeader>
                  <CardTitle>Nutritional Analysis: <span className="text-primary">{analysisResult.foodItem}</span></CardTitle>
                  <CardDescription>Serving Size: {analysisResult.servingSize}</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="p-4 rounded-lg bg-muted">
                        <p className="text-2xl font-bold font-headline">{analysisResult.calories}</p>
                        <p className="text-sm text-muted-foreground">Calories</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                        <p className="text-2xl font-bold font-headline">{analysisResult.proteins}g</p>
                        <p className="text-sm text-muted-foreground">Protein</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                        <p className="text-2xl font-bold font-headline">{analysisResult.carbohydrates}g</p>
                        <p className="text-sm text-muted-foreground">Carbs</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                        <p className="text-2xl font-bold font-headline">{analysisResult.fats}g</p>
                        <p className="text-sm text-muted-foreground">Fats</p>
                    </div>
                </CardContent>
              </Card>
            )}

            {suitability && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sky-400">
                    <Info className="h-6 w-6" />
                    Age-Based Suitability Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className='flex items-center gap-4'>
                    <h4 className="font-semibold">Suitability for age {age}:</h4>
                    <Badge variant={getSuitabilityBadgeVariant(suitability.suitability)}>{suitability.suitability}</Badge>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Reasoning:</h4>
                    <p className="text-muted-foreground">{suitability.reasoning}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {alternatives && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-accent">Healthier Alternatives & Insights</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="font-semibold mb-2">Suggestions:</h4>
                            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                {alternatives.healthierAlternatives.map((alt, index) => <li key={index}>{alt}</li>)}
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Recommendations:</h4>
                            <p className="text-muted-foreground">{alternatives.recommendations}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="search">
        <Card className="max-w-4xl mx-auto mt-6 bg-card/30 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Search for Food</CardTitle>
            <CardDescription>Enter a food item to get its nutritional information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
                <Input placeholder="e.g., 'Avocado Toast'" />
                <Button>Search</Button>
            </div>
            <div className="text-center text-muted-foreground pt-8">
                <p>Search results will appear here.</p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="barcode">
        <Card className="max-w-4xl mx-auto mt-6 bg-card/30 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Scan Barcode</CardTitle>
            <CardDescription>Use your camera to scan a product's barcode.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <Button className="w-full md:w-auto">
                <Barcode className="mr-2 h-4 w-4" />
                Open Scanner
            </Button>
            <div className="text-center text-muted-foreground pt-8">
                <p>Scanner not available in web preview.</p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
