
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, ArrowRight, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { personalizedReadinessFeedback, PersonalizedReadinessFeedbackInput } from "@/ai/flows/personalized-readiness-feedback-flow";
import { calculateReadinessScores } from "@/lib/scoring-logic";
import { useUser, useFirestore } from "@/firebase";
import { collection, addDoc, doc, setDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function AssessmentPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const totalSteps = 4;

  const [formData, setFormData] = useState<PersonalizedReadinessFeedbackInput>({
    totalDsaQuestionsSolved: 0,
    dsaDifficultyDistribution: { easy: 0, medium: 0, hard: 0 },
    numberOfProjects: 0,
    projectTypes: [],
    internshipExperience: false,
    coreSubjectKnowledge: { os: 3, dbms: 3, cn: 3, oops: 3 },
    resumeReviewed: false,
    communicationSkillRating: 3,
    mockInterviewsAttempted: 0,
    aptitudePreparationLevel: 3,
    consistencyStudyDaysPerWeek: 5,
    targetPlacementType: 'product-based'
  });

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  const nextStep = () => setStep(s => Math.min(totalSteps, s + 1));
  const prevStep = () => setStep(s => Math.max(1, s - 1));

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Calculate Scores
      const scores = calculateReadinessScores(formData);
      
      // 2. Get AI Feedback
      const feedback = await personalizedReadinessFeedback(formData);

      // 3. Persist Metrics to Firestore
      const timestamp = new Date().toISOString();
      
      await addDoc(collection(db, "students", user.uid, "metrics"), {
        ...formData,
        studentId: user.uid,
        recordedAt: timestamp
      });

      // 4. Create History Snapshot
      await addDoc(collection(db, "students", user.uid, "monthlyProgress"), {
        studentId: user.uid,
        reportDate: timestamp,
        productScore: scores.productScore,
        serviceScore: scores.serviceScore,
        readinessLevel: feedback.readinessLevel,
        input: formData,
        feedback: feedback,
        shortlistProb: scores.shortlistProb,
        interviewProb: scores.interviewProb
      });

      toast({
        title: "Assessment Complete!",
        description: "Your readiness scores have been calculated and saved.",
      });

      router.push("/dashboard");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error saving assessment",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  if (isUserLoading) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-2xl space-y-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="bg-primary p-2 rounded-xl">
            <GraduationCap className="text-white h-8 w-8" />
          </div>
          <h1 className="text-3xl font-headline font-bold">Placement Readiness Assessment</h1>
          <div className="w-full space-y-2">
            <div className="flex justify-between text-sm font-medium text-muted-foreground px-1">
              <span>Step {step} of {totalSteps}</span>
              <span>{Math.round((step / totalSteps) * 100)}% Complete</span>
            </div>
            <Progress value={(step / totalSteps) * 100} className="h-2" />
          </div>
        </div>

        <Card className="shadow-lg border-none">
          <CardContent className="pt-8">
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <CardHeader className="px-0 pt-0">
                  <CardTitle>Technical: DSA & Projects</CardTitle>
                  <CardDescription>Tell us about your coding journey and practical experience.</CardDescription>
                </CardHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Total DSA Questions</Label>
                    <Input 
                      type="number" 
                      value={formData.totalDsaQuestionsSolved}
                      onChange={(e) => setFormData({...formData, totalDsaQuestionsSolved: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Target Company Type</Label>
                    <Select 
                      value={formData.targetPlacementType}
                      onValueChange={(val: 'product-based' | 'service-based') => setFormData({...formData, targetPlacementType: val})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="product-based">Product Based (FAANG, Unicorns)</SelectItem>
                        <SelectItem value="service-based">Service Based (TCS, Infosys)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Number of Projects</Label>
                    <Input 
                      type="number" 
                      value={formData.numberOfProjects}
                      onChange={(e) => setFormData({...formData, numberOfProjects: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Internship Experience</Label>
                    <Select 
                      value={formData.internshipExperience ? "yes" : "no"}
                      onValueChange={(val) => setFormData({...formData, internshipExperience: val === "yes"})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Yes, I have completed an internship</SelectItem>
                        <SelectItem value="no">No internship experience yet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <CardHeader className="px-0 pt-0">
                  <CardTitle>DSA Difficulty Distribution</CardTitle>
                  <CardDescription>Help us understand the depth of your problem-solving skills.</CardDescription>
                </CardHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Easy Questions</Label>
                      <Input 
                        type="number" 
                        value={formData.dsaDifficultyDistribution.easy}
                        onChange={(e) => setFormData({
                          ...formData, 
                          dsaDifficultyDistribution: { ...formData.dsaDifficultyDistribution, easy: parseInt(e.target.value) || 0 }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Medium Questions</Label>
                      <Input 
                        type="number" 
                        value={formData.dsaDifficultyDistribution.medium}
                        onChange={(e) => setFormData({
                          ...formData, 
                          dsaDifficultyDistribution: { ...formData.dsaDifficultyDistribution, medium: parseInt(e.target.value) || 0 }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Hard Questions</Label>
                      <Input 
                        type="number" 
                        value={formData.dsaDifficultyDistribution.hard}
                        onChange={(e) => setFormData({
                          ...formData, 
                          dsaDifficultyDistribution: { ...formData.dsaDifficultyDistribution, hard: parseInt(e.target.value) || 0 }
                        })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Main Project Type</Label>
                    <Select 
                      onValueChange={(val) => setFormData({...formData, projectTypes: [val]})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select primary project category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CRUD">CRUD / Simple Management</SelectItem>
                        <SelectItem value="Full-stack">Full-stack Application</SelectItem>
                        <SelectItem value="AI-based">AI / ML Project</SelectItem>
                        <SelectItem value="Systems">Low-level / Systems</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <CardHeader className="px-0 pt-0">
                  <CardTitle>Core Subject Knowledge</CardTitle>
                  <CardDescription>Rate your understanding of computer science fundamentals (1-5).</CardDescription>
                </CardHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.entries(formData.coreSubjectKnowledge).map(([key, val]) => (
                    <div key={key} className="space-y-2">
                      <Label className="uppercase">{key}</Label>
                      <Select 
                        value={val.toString()}
                        onValueChange={(v) => setFormData({
                          ...formData,
                          coreSubjectKnowledge: { ...formData.coreSubjectKnowledge, [key]: parseInt(v) }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5].map(num => (
                            <SelectItem key={num} value={num.toString()}>{num} - {num === 1 ? 'Novice' : num === 5 ? 'Expert' : 'Intermediate'}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                  <div className="space-y-2 md:col-span-2">
                    <Label>Resume Status</Label>
                    <Select 
                      value={formData.resumeReviewed ? "yes" : "no"}
                      onValueChange={(v) => setFormData({...formData, resumeReviewed: v === "yes"})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Professionally Reviewed</SelectItem>
                        <SelectItem value="no">Not Reviewed Yet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <CardHeader className="px-0 pt-0">
                  <CardTitle>Behavioral & Consistency</CardTitle>
                  <CardDescription>Final step: tell us about your soft skills and habits.</CardDescription>
                </CardHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Communication Skill (1-5)</Label>
                    <Input 
                      type="number" 
                      min="1" 
                      max="5"
                      value={formData.communicationSkillRating}
                      onChange={(e) => setFormData({...formData, communicationSkillRating: parseInt(e.target.value) || 3})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Mock Interviews Attempted</Label>
                    <Input 
                      type="number"
                      value={formData.mockInterviewsAttempted}
                      onChange={(e) => setFormData({...formData, mockInterviewsAttempted: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Aptitude Prep Level (1-5)</Label>
                    <Input 
                      type="number"
                      min="1"
                      max="5"
                      value={formData.aptitudePreparationLevel}
                      onChange={(e) => setFormData({...formData, aptitudePreparationLevel: parseInt(e.target.value) || 3})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Study Days Per Week (0-7)</Label>
                    <Input 
                      type="number"
                      min="0"
                      max="7"
                      value={formData.consistencyStudyDaysPerWeek}
                      onChange={(e) => setFormData({...formData, consistencyStudyDaysPerWeek: parseInt(e.target.value) || 0})}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between mt-12">
              <Button 
                variant="outline" 
                onClick={prevStep} 
                disabled={step === 1 || loading}
              >
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
              {step < totalSteps ? (
                <Button onClick={nextStep} className="bg-primary hover:bg-primary/90">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit} 
                  className="bg-accent hover:bg-accent/90"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing Readiness...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" /> Generate Report
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
