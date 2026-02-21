"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from 'recharts';
import { 
  Trophy, 
  Target, 
  Zap, 
  TrendingUp, 
  Briefcase, 
  Users,
  AlertTriangle,
  Lightbulb
} from "lucide-react";
import { Nav } from "@/components/nav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const savedData = localStorage.getItem("placementProData");
    if (!savedData) {
      router.push("/assessment");
      return;
    }
    setData(JSON.parse(savedData));
  }, [router]);

  if (!data) return null;

  const { input, scores, feedback } = data;

  const radarData = [
    { subject: 'DSA', A: (input.totalDsaQuestionsSolved / 300) * 100 },
    { subject: 'Projects', A: (input.numberOfProjects / 5) * 100 },
    { subject: 'Core Sub', A: (scores.productScore * 0.8) },
    { subject: 'Soft Skills', A: input.communicationSkillRating * 20 },
    { subject: 'Consistency', A: (input.consistencyStudyDaysPerWeek / 7) * 100 },
    { subject: 'Mock Prep', A: (input.mockInterviewsAttempted / 5) * 100 },
  ];

  const barData = [
    { name: 'Shortlist', value: scores.shortlistProb },
    { name: 'Interview', value: scores.interviewProb },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background pb-20 md:pb-0">
      <Nav />
      
      <main className="flex-1 p-4 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-headline font-bold text-primary">Your Readiness Dashboard</h2>
            <p className="text-muted-foreground">Comprehensive analysis for {input.targetPlacementType === 'product-based' ? 'Product-Based' : 'Service-Based'} roles.</p>
          </div>
          <Badge variant="secondary" className="px-4 py-2 text-sm font-semibold h-fit">
            Status: {feedback.readinessLevel}
          </Badge>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="shadow-sm border-none bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Product Score</span>
              </div>
              <div className="text-3xl font-bold">{scores.productScore}%</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-none bg-gradient-to-br from-accent/5 to-accent/10">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-5 w-5 text-accent" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Service Score</span>
              </div>
              <div className="text-3xl font-bold">{scores.serviceScore}%</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-none bg-gradient-to-br from-green-500/5 to-green-500/10">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Shortlist Prob.</span>
              </div>
              <div className="text-3xl font-bold">{scores.shortlistProb}%</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-none bg-gradient-to-br from-purple-500/5 to-purple-500/10">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="h-5 w-5 text-purple-600" />
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Interview Prob.</span>
              </div>
              <div className="text-3xl font-bold">{scores.interviewProb}%</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2 border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Skill Radar</CardTitle>
              <CardDescription>Visual breakdown of your preparation pillars.</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar
                    name="Student"
                    dataKey="A"
                    stroke="#3F51B5"
                    fill="#3F51B5"
                    fillOpacity={0.6}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm flex flex-col">
            <CardHeader>
              <CardTitle className="text-lg">Weakest Areas</CardTitle>
              <CardDescription>Targeted for improvement</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="space-y-4">
                {feedback.weakestAreas.map((area: string, i: number) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-destructive/5 text-destructive border border-destructive/10">
                    <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                    <span className="text-sm font-medium">{area}</span>
                  </div>
                ))}
              </div>
            </CardContent>
            <div className="p-6 pt-0 mt-auto">
              <Button onClick={() => router.push('/roadmap')} className="w-full bg-primary">View Action Plan</Button>
            </div>
          </Card>
        </div>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">AI Suggestions & Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {feedback.personalizedSuggestions.map((suggestion: string, i: number) => (
                  <div key={i} className="flex gap-4 p-4 rounded-xl bg-accent/5 border border-accent/10">
                    <div className="bg-accent/20 h-8 w-8 rounded-full flex items-center justify-center shrink-0">
                      <Lightbulb className="h-4 w-4 text-accent" />
                    </div>
                    <p className="text-sm text-muted-foreground italic leading-relaxed">{suggestion}</p>
                  </div>
                ))}
              </div>
              <div className="bg-muted/30 p-6 rounded-2xl flex flex-col justify-center items-center text-center">
                <Trophy className="h-12 w-12 text-primary mb-4 opacity-50" />
                <h3 className="font-bold text-lg mb-2">Readiness Level: {feedback.readinessLevel}</h3>
                <p className="text-sm text-muted-foreground max-w-[300px]">
                  You are currently tracked for {input.targetPlacementType === 'product-based' ? 'Product Roles' : 'Service Roles'}. Consistency is your strongest tool.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}