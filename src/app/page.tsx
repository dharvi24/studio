
"use client";

import Link from "next/link";
import { GraduationCap, ArrowRight, Target, BarChart3, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useUser } from "@/firebase";

export default function Home() {
  const { user } = useUser();
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-student');

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-1.5 rounded-lg">
            <graduationCap className="text-white h-6 w-6" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight text-primary">PlacementPro</span>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <Link href="/dashboard">
              <Button className="bg-primary hover:bg-primary/90">Go to Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" className="font-medium">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-primary hover:bg-primary/90">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">
        <section className="px-6 py-12 md:py-24 container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-headline font-bold leading-tight">
                  Are you ready for your <span className="text-primary underline decoration-accent">Dream Placement?</span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-[540px]">
                  Get a comprehensive analysis of your technical and behavioral skills. PlacementPro uses AI to build your personalized roadmap to success.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href={user ? "/assessment" : "/signup"}>
                  <Button size="lg" className="bg-primary hover:bg-primary/90 h-14 px-8 text-lg w-full sm:w-auto rounded-xl shadow-lg">
                    Analyze My Readiness
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative aspect-square md:aspect-video rounded-3xl overflow-hidden shadow-2xl">
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  fill
                  className="object-cover"
                  data-ai-hint={heroImage.imageHint}
                />
              )}
            </div>
          </div>
        </section>

        <section className="bg-white/50 py-24 px-6 border-y">
          <div className="container mx-auto">
            <h2 className="text-3xl font-headline font-bold text-center mb-16">Designed for Future Engineers</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Smart Scoring",
                  desc: "Weighted algorithms distinguish between product-based and service-based readiness levels.",
                  icon: Target,
                },
                {
                  title: "AI-Powered Roadmap",
                  desc: "Get a custom 30-day action plan generated specifically for your weakest areas.",
                  icon: Rocket,
                },
                {
                  title: "Data Visualization",
                  desc: "Track your monthly growth with radar charts and success probability indicators.",
                  icon: BarChart3,
                },
              ].map((feature, i) => (
                <div key={i} className="bg-white p-8 rounded-2xl border shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
                  <div className="bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 px-6 text-center text-muted-foreground border-t">
        <p>&copy; 2024 PlacementPro. Helping students land their dream roles.</p>
      </footer>
    </div>
  );
}
