'use client';

import { useState } from 'react';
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
import type { NutritionalInfo } from '@/types';
import { Loader2, UploadCloud } from 'lucide-react';
import Image from 'next/image';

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

export function MultiAnalysisView() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<NutritionalInfo[]>([]);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      setSelectedFiles(files);
      setPreviews(files.map(file => URL.createObjectURL(file)));
      setAnalysisResults([]);
    }
  };

  const handleAnalyze = async () => {
    if (selectedFiles.length === 0) {
      toast({
        title: 'No files selected',
        description: 'Please select one or more images to analyze.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setAnalysisResults([]);

    try {
      const dataUris = await Promise.all(selectedFiles.map(toBase64));
      const results = await classifyMultipleFoodImages(dataUris);
      if (!results || results.length === 0) {
        throw new Error('Could not analyze the selected images.');
      }
      setAnalysisResults(results);
    } catch (error) {
      console.error('Multi-image analysis error:', error);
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

  return (
    <Card className="max-w-6xl mx-auto mt-6 bg-card/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Advanced Multi-Scan</CardTitle>
        <CardDescription>
          Upload multiple food images. Our AI will classify each item separately.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center justify-center w-full">
          <label htmlFor="multi-file-upload" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer border-border hover:bg-muted/50">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
              <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold text-primary">Click to upload</span> or drag and drop</p>
              <p className="text-xs text-muted-foreground">Upload up to 5 images (PNG, JPG, WEBP)</p>
              {previews.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {previews.map((src, index) => (
                    <Image key={index} src={src} alt={`preview ${index}`} width={60} height={60} className="rounded-md object-cover" />
                  ))}
                </div>
              )}
            </div>
            <Input id="multi-file-upload" type="file" className="hidden" accept="image/*" multiple onChange={handleFileChange} />
          </label>
        </div>

        <Button onClick={handleAnalyze} disabled={isLoading || selectedFiles.length === 0} className="w-full">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            `Analyze ${selectedFiles.length} Image(s)`
          )}
        </Button>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: selectedFiles.length }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4 space-y-3">
                  <div className="h-32 bg-muted rounded"></div>
                  <div className="h-6 w-2/3 bg-muted rounded"></div>
                  <div className="h-4 w-1/2 bg-muted rounded"></div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-12 bg-muted rounded"></div>
                    <div className="h-12 bg-muted rounded"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {analysisResults.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {analysisResults.map((result, index) => (
                    <Card key={index} className="overflow-hidden">
                        <Image src={previews[index]} alt={result.foodItem} width={400} height={250} className="w-full h-40 object-cover" />
                        <CardHeader>
                            <CardTitle className="text-primary">{result.foodItem}</CardTitle>
                            <CardDescription>Serving Size: {result.servingSize}</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-2 text-sm">
                            <div className="p-2 rounded-lg bg-muted/50">
                                <p className="font-bold">{result.calories} <span className="text-xs text-muted-foreground">kcal</span></p>
                            </div>
                            <div className="p-2 rounded-lg bg-muted/50">
                                <p className="font-bold">{result.proteins}g <span className="text-xs text-muted-foreground">Protein</span></p>
                            </div>
                             <div className="p-2 rounded-lg bg-muted/50">
                                <p className="font-bold">{result.carbohydrates}g <span className="text-xs text-muted-foreground">Carbs</span></p>
                            </div>
                            <div className="p-2 rounded-lg bg-muted/50">
                                <p className="font-bold">{result.fats}g <span className="text-xs text-muted-foreground">Fat</span></p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        )}

      </CardContent>
    </Card>
  );
}
