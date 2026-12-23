import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Sun, Moon, Laptop, Check, Palette } from "lucide-react";

type ThemeOption = "light" | "dark" | "system";

export default function ThemeSettingsPage() {
  const { toast } = useToast();

  const [currentTheme, setCurrentTheme] = useState<ThemeOption>(() => {
    return (localStorage.getItem("app_theme") as ThemeOption) || "system";
  });

  const applyTheme = (theme: ThemeOption) => {
    setCurrentTheme(theme);
    localStorage.setItem("app_theme", theme);

    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (theme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      // System default
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }

    toast({
      title: "Theme Updated",
      description: `Interface appearance set to ${
        theme === "light" ? "Light Mode" : theme === "dark" ? "Dark Mode" : "System Default"
      }.`
    });
  };

  const options = [
    {
      id: "light" as ThemeOption,
      title: "Light Mode",
      desc: "Clean high-contrast daytime interface with crisp white backgrounds",
      icon: Sun,
      iconBg: "bg-amber-50 text-amber-600",
      previewBg: "bg-white border-gray-200"
    },
    {
      id: "dark" as ThemeOption,
      title: "Dark Mode",
      desc: "Deep OLED slate theme optimized for low-light trading sessions",
      icon: Moon,
      iconBg: "bg-indigo-50 text-indigo-600",
      previewBg: "bg-slate-900 border-slate-700"
    },
    {
      id: "system" as ThemeOption,
      title: "System Default",
      desc: "This will use your device settings and adapt automatically",
      icon: Laptop,
      iconBg: "bg-blue-50 text-blue-600",
      previewBg: "bg-gradient-to-r from-white to-slate-900 border-gray-300"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="Themes" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-4">
        <p className="text-xs text-gray-500 px-1 font-medium">
          Choose your visual appearance preference for dashboard, cards, and reports
        </p>

        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          {options.map((opt) => {
            const isSelected = currentTheme === opt.id;
            const Icon = opt.icon;
            return (
              <div
                key={opt.id}
                onClick={() => applyTheme(opt.id)}
                className={`p-4 flex items-center justify-between cursor-pointer transition-colors ${
                  isSelected ? 'bg-blue-50/40' : 'hover:bg-gray-50/60'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 pr-4">
                  <div className={`w-10 h-10 rounded-xl ${opt.iconBg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <span>{opt.title}</span>
                      {opt.id === "system" && (
                        <Badge variant="outline" className="text-[10px] py-0 font-semibold bg-gray-100 text-gray-700 border-gray-300">
                          Recommended
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">
                      {opt.desc}
                    </div>
                  </div>
                </div>

                <div className="flex-shrink-0 flex items-center">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    isSelected 
                      ? 'border-blue-600 bg-blue-600 text-white' 
                      : 'border-gray-300 bg-white'
                  }`}>
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </div>
              </div>
            );
          })}
        </Card>

        {/* Footer Note */}
        <div className="p-4 rounded-2xl bg-white border border-gray-200/80 text-center space-y-1">
          <span className="text-xs font-semibold text-gray-700 block">Automatic Synchronization</span>
          <p className="text-[11px] text-gray-500">
            System Default will monitor your device's light/dark mode changes in real-time.
          </p>
        </div>
      </div>
    </div>
  );
}
