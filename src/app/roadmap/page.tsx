
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Nav } from "@/components/nav";
import { 
  CheckCircle2, 
  Calendar, 
  Flag, 
  Zap, 
  BookOpen, 
  Code, 
  Video,
  ArrowRight,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";

export default function RoadmapPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();

  const historyQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, "students", user.uid, "monthlyProgress"),
      orderBy("reportDate", "desc"),
      limit(1)
    );
  }, [db, user]);

  const { data: latestProgress, isLoading: isDataLoading } = useCollection(historyQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  const assessmentData = latestProgress?.[0];

  if (isUserLoading || isDataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!assessmentData) {
    return (
      <div className="flex flex-col md:flex-row min-h-screen bg-background">
        <Nav />
        <main className="flex-1 p-8 flex flex-col items-center justify-center text-center space-y-4">
          <h2 className="text-2xl font-bold">No Roadmap Found</h2>
          <p className="text-muted-foreground">Complete an assessment to generate your personalized 30-day roadmap.</p>
          <button onClick={() => router.push('/assessment')} className="bg-primary text-white px-6 py-2 rounded-lg">Start Now</button>
        </main>
      </div>
    );
  }

  const { feedback } = assessmentData;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background pb-20 md:pb-0">
      <Nav />
      
      <main className="flex-1 p-4 md:p-8 space-y-8 max-w-5xl mx-auto w-full">
        <header className="space-y-1">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Flag className="h-5 w-5" />
            <span className="text-sm font-bold uppercase tracking-wider">Your Personalized Path</span>
          </div>
          <h2 className="text-4xl font-headline font-bold">30-Day Growth Roadmap</h2>
          <p className="text-muted-foreground">Strategic milestones designed to elevate your placement readiness status.</p>
        </header>

        <div className="space-y-6">
          {feedback.thirtyDayActionPlan.map((step: any, i: number) => (
            <div key={i} className="group flex gap-4 md:gap-6 items-start">
              <div className="flex flex-col items-center">
                <div className="bg-primary text-white h-10 w-10 rounded-full flex items-center justify-center font-bold text-lg shrink-0 z-10">
                  {i + 1}
                </div>
                {i !== feedback.thirtyDayActionPlan.length - 1 && (
                  <div className="w-0.5 bg-border flex-1 my-2 group-hover:bg-primary/30 transition-colors" />
                )}
              </div>
              
              <Card className="flex-1 border-none shadow-sm group-hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <Badge variant="outline" className="bg-primary/5 text-primary border-primary/10 px-3 py-1">
                      {step.skillArea}
                    </Badge>
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                      <Calendar className="h-4 w-4" />
                      Priority {step.priority}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-3">{step.action}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      High Impact
                    </div>
                    <Separator orientation="vertical" className="h-4" />
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Target Goal
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        <section className="bg-primary/5 rounded-3xl p-8 border border-primary/10">
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            Recommended Resources
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { label: "DSA Masterclass", icon: Code, platform: "LeetCode Premium" },
              { label: "System Design Fundamentals", icon: Zap, platform: "Educative.io" },
              { label: "Behavioral Interview Prep", icon: Video, platform: "MockAI Tools" },
              { label: "DBMS & OS Deep Dive", icon: BookOpen, platform: "Striver's Sheets" },
            ].map((res, i) => (
              <div key={i} className="bg-white p-4 rounded-xl flex items-center justify-between border hover:border-primary transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-2 rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">
                    <res.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">{res.label}</div>
                    <div className="text-xs text-muted-foreground">{res.platform}</div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
