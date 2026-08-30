import { X, Save, Star, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WardrobeItem } from "./WardrobeItemCard";
import { CountryCode, getCountryConfig } from "@/lib/countrySlang";

export type OutfitMatch = {
  name: string;
  item_ids: string[];
  match_score: number;
  explanation: string;
  occasion: string;
};

type SmartMatchesModalProps = {
  open: boolean;
  onClose: () => void;
  matches: OutfitMatch[];
  items: WardrobeItem[];
  onSaveOutfit: (match: OutfitMatch) => void;
  countryCode: CountryCode;
};

const SmartMatchesModal = ({
  open,
  onClose,
  matches,
  items,
  onSaveOutfit,
  countryCode,
}: SmartMatchesModalProps) => {
  const getItemById = (id: string) => items.find((item) => item.id === id);
  const countryConfig = getCountryConfig(countryCode);

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-400";
    if (score >= 75) return "text-yellow-400";
    return "text-orange-400";
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return "Perfect Match!";
    if (score >= 75) return "Great Combo!";
    return "Could Work";
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-purple-900 via-blue-900 to-pink-900 border-white/20">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <Star className="h-6 w-6 text-yellow-400" />
            Smart Outfit Matches
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {matches.length === 0 ? (
            <div className="text-center text-purple-200 py-8">
              <ShoppingBag className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Add more items to get outfit suggestions</p>
            </div>
          ) : (
            matches.map((match, index) => (
              <Card
                key={index}
                className="bg-white/10 backdrop-blur-lg border-white/20 p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-white font-bold text-lg">{match.name}</h3>
                    <Badge className="bg-purple-500/50 text-white mt-1">
                      {match.occasion}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className={`text-3xl font-bold ${getScoreColor(match.match_score)}`}>
                      {match.match_score}%
                    </div>
                    <div className="text-sm text-purple-200">
                      {getScoreMessage(match.match_score)}
                    </div>
                  </div>
                </div>

                {/* Item images */}
                <div className="flex gap-3 overflow-x-auto pb-2 mb-3">
                  {match.item_ids.map((id) => {
                    const item = getItemById(id);
                    if (!item) return null;
                    return (
                      <div
                        key={id}
                        className="flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden bg-black/20"
                      >
                        <img
                          src={item.image_url}
                          alt={item.item_type}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                <p className="text-purple-200 text-sm mb-3">{match.explanation}</p>

                <Button
                  onClick={() => onSaveOutfit(match)}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                >
                  <Save className="mr-2 h-4 w-4" />
                  Save Outfit
                </Button>
              </Card>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SmartMatchesModal;
