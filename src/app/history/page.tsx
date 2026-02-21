
"use client";

import { useMemo } from "react";
import { Nav } from "@/components/nav";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { format } from "date-fns";
import { TrendingUp, TrendingDown, Minus, History as HistoryIcon, Loader2 } from "lucide-react";

export default function HistoryPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const historyQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, "students", user.uid, "monthlyProgress"),
      orderBy("reportDate", "desc")
    );
  }, [db, user]);

  const { data: progressHistory, isLoading } = useCollection(historyQuery);

  if (isUserLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background pb-20 md:pb-0">
      <Nav />
      
      <main className="flex-1 p-4 md:p-8 space-y-8 max-w-6xl mx-auto w-full">
        <header className="space-y-1">
          <div className="flex items-center gap-2 text-primary mb-2">
            <HistoryIcon className="h-5 w-5" />
            <span className="text-sm font-bold uppercase tracking-wider">Growth Analytics</span>
          </div>
          <h2 className="text-4xl font-headline font-bold">Assessment History</h2>
          <p className="text-muted-foreground">Track your readiness trajectory across monthly evaluations.</p>
        </header>

        <Card className="border-none shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Product Readiness</TableHead>
                <TableHead>Service Readiness</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!progressHistory || progressHistory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    No assessments found. Start your first assessment to begin tracking.
                  </TableCell>
                </TableRow>
              ) : (
                progressHistory.map((entry, i) => {
                  const prevEntry = progressHistory[i + 1];
                  const diff = prevEntry ? entry.productScore - prevEntry.productScore : 0;

                  return (
                    <TableRow key={entry.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="font-medium">
                        {format(new Date(entry.reportDate), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold">{entry.productScore}%</span>
                          <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className="bg-primary h-full" style={{ width: `${entry.productScore}%` }} />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold">{entry.serviceScore}%</span>
                          <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className="bg-accent h-full" style={{ width: `${entry.serviceScore}%` }} />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/10">
                          {entry.readinessLevel}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {diff > 0 ? (
                          <div className="flex items-center gap-1 text-green-600 font-bold">
                            <TrendingUp className="h-4 w-4" /> +{diff}%
                          </div>
                        ) : diff < 0 ? (
                          <div className="flex items-center gap-1 text-destructive font-bold">
                            <TrendingDown className="h-4 w-4" /> {diff}%
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-muted-foreground font-medium">
                            <Minus className="h-4 w-4" /> No Change
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      </main>
    </div>
  );
}
