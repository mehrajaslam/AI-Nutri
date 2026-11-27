import Link from 'next/link';
import { ScanLine } from 'lucide-react';
import { DailyGoalsCard } from '@/components/dashboard/daily-goals-card';
import { MacrosCard } from '@/components/dashboard/macros-card';
import { MealLogCard } from '@/components/dashboard/meal-log-card';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  return (
    <div className="relative">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <div className="lg:col-span-1 xl:col-span-1">
            <DailyGoalsCard />
        </div>
        <div className="lg:col-span-1 xl:col-span-1">
            <MacrosCard />
        </div>
        <div className="lg:col-span-1 xl:col-span-2">
            <MealLogCard />
        </div>
      </div>

       <Link href="/analyze">
        <Button
          variant="default"
          size="icon"
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-20 bg-primary hover:bg-primary/90"
          aria-label="Analyze Food"
        >
          <ScanLine className="h-8 w-8" />
        </Button>
      </Link>
    </div>
  );
}
