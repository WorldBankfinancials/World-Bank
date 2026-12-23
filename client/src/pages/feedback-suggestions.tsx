import React, { useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { MessageSquare, Star, Send, CheckCircle2, HeartHandshake } from "lucide-react";

export default function FeedbackSuggestionsPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState("Banking Experience");
  const [feedbackText, setFeedbackText] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const categories = [
    "Banking Experience",
    "Security & 2FA",
    "Wire Transfers",
    "Cards & Mobile Pay",
    "Feature Suggestion"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) {
      toast({
        title: "Feedback Message Required",
        description: "Please share a few words about your banking experience.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitted(true);
    toast({
      title: "Feedback Received",
      description: "Thank you! Your institutional feedback has been routed to our core product team."
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="Feedback & Suggestions" />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-4">
        {isSubmitted ? (
          <Card className="border-gray-200/90 shadow-sm bg-white rounded-3xl p-8 text-center space-y-4 animate-in fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-gray-900">
                Thank You for Your Feedback!
              </h2>
              <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                Your evaluation helps us refine World Bank Institutional Core Banking security and workflow efficiency.
              </p>
            </div>
            <div className="pt-2">
              <Button
                onClick={() => setLocation('/settings')}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold px-6 py-2"
              >
                Back to Settings
              </Button>
            </div>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Rating Stars Card */}
            <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-5 text-center space-y-2">
              <span className="text-xs font-semibold text-gray-500 block uppercase tracking-wider">
                How is your overall banking experience?
              </span>
              <div className="flex items-center justify-center gap-2 py-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-gray-800 block">
                {rating === 5 ? "Exceptional Institutional Service (5/5)" : rating === 4 ? "Very Good (4/5)" : rating === 3 ? "Satisfactory (3/5)" : "Needs Improvement"}
              </span>
            </Card>

            {/* Category Pills */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
                Category
              </Label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                      category === cat
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Feedback Message */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
                Your Insights or Suggestions
              </Label>
              <Textarea
                rows={5}
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="What features or workflows would you like to see improved or introduced?"
                className="rounded-2xl border-gray-200 bg-white text-xs p-3.5 focus-visible:ring-blue-500"
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Feedback</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
