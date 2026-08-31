import { Shirt, Grid, List, Sparkles, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import CountrySelector from "@/components/CountrySelector";
import { CountryCode } from "@/lib/countrySlang";

type ViewMode = "grid" | "list" | "360";

type WardrobeHeaderProps = {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  countryCode: CountryCode;
  setCountryCode: (code: CountryCode) => void;
  onSmartMatches: () => void;
  isGenerating: boolean;
};

const WardrobeHeader = ({
  viewMode,
  setViewMode,
  countryCode,
  setCountryCode,
  onSmartMatches,
  isGenerating,
}: WardrobeHeaderProps) => {
  return (
    <div className="text-center mb-6">
      <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 flex items-center justify-center gap-3">
        <Shirt className="h-10 w-10 md:h-12 md:w-12" />
        My Wardrobe
      </h1>
      <p className="text-purple-200 text-base md:text-lg mb-4">
        Upload and organize your fashion pieces
      </p>

      {/* Controls Row */}
      <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
        {/* View Toggle */}
        <div className="flex items-center gap-2 bg-white/10 rounded-lg p-1">
          <Button
            variant={viewMode === "grid" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("grid")}
            className={viewMode === "grid" ? "bg-purple-500" : "text-white hover:bg-white/20"}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("list")}
            className={viewMode === "list" ? "bg-purple-500" : "text-white hover:bg-white/20"}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "360" ? "default" : "ghost"}
            size="sm"
            onClick={() => setViewMode("360")}
            className={viewMode === "360" ? "bg-purple-500" : "text-white hover:bg-white/20"}
            title="360° view"
          >
            <RotateCw className="h-4 w-4" />
          </Button>
        </div>

        {/* Country Selector */}
        <div className="flex items-center gap-2">
          <span className="text-white text-sm">Language:</span>
          <CountrySelector value={countryCode} onChange={setCountryCode} />
        </div>

        {/* Smart Combinations Button */}
        <Button
          onClick={onSmartMatches}
          disabled={isGenerating}
          className="bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600"
        >
          <Sparkles className="mr-2 h-4 w-4" />
          {isGenerating ? "Generating..." : "Smart Combinations"}
        </Button>
      </div>
    </div>
  );
};

export default WardrobeHeader;
