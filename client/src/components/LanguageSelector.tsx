import { Globe, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage, supportedLanguages, Language } from '@/contexts/LanguageContext';

export default function LanguageSelector({ className = '' }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  
  const currentLang = supportedLanguages.find(l => l.code === language) || supportedLanguages[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={`h-9 px-2.5 py-1.5 gap-1.5 text-xs font-medium border-gray-200 hover:bg-gray-50 bg-white shadow-xs rounded-md ${className}`}
        >
          <Globe className="w-3.5 h-3.5 text-gray-500" />
          <span className="text-base leading-none">{currentLang.flag}</span>
          <span className="font-semibold text-gray-700 hidden sm:inline">{currentLang.native}</span>
          <span className="text-gray-400 text-[10px] hidden sm:inline uppercase">({currentLang.code})</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 max-h-80 overflow-y-auto z-50 p-1.5 shadow-lg border-gray-200">
        <DropdownMenuLabel className="text-xs text-gray-500 font-semibold px-2 py-1">
          Select Region & Language
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-1" />
        {supportedLanguages.map((lang) => {
          const isSelected = language === lang.code;
          return (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => setLanguage(lang.code as Language)}
              className={`flex items-center justify-between px-2.5 py-2 cursor-pointer rounded-md transition-colors ${
                isSelected ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg leading-none">{lang.flag}</span>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-semibold leading-tight">{lang.native}</span>
                  <span className="text-[10px] text-gray-500 leading-tight">{lang.name} • {lang.region}</span>
                </div>
              </div>
              {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0 ml-2" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
