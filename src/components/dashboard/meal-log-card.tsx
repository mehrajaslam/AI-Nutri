import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Coffee, Fish, Pizza, Plus, Salad } from 'lucide-react';
import Link from 'next/link';

const meals = [
    { name: 'Breakfast', icon: Coffee },
    { name: 'Lunch', icon: Salad },
    { name: 'Dinner', icon: Fish },
    { name: 'Snacks', icon: Pizza },
];

export function MealLogCard() {
  return (
    <Card className="bg-card/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Log Your Meals</CardTitle>
        <CardDescription>Add items to your daily food log.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        {meals.map((meal) => (
            <Button key={meal.name} variant="outline" className="h-20 flex-col gap-2 justify-center" asChild>
                <Link href="/analyze">
                    <meal.icon className="h-6 w-6 text-primary" />
                    <span>{meal.name}</span>
                </Link>
            </Button>
        ))}
      </CardContent>
    </Card>
  );
}
