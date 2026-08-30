import { Trash2, Calendar, AlertTriangle, Shirt as ShirtIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { CountryCode, getCountryConfig } from "@/lib/countrySlang";

export type WardrobeItem = {
  id: string;
  image_url: string;
  item_type: string;
  color?: string;
  brand?: string;
  notes?: string;
  category?: string;
  style?: string;
  material?: string;
  pattern?: string;
  wear_condition?: string;
  wear_count?: number;
  last_worn?: string;
  hex_colors?: string[];
  ai_description?: string;
};

type WardrobeItemCardProps = {
  item: WardrobeItem;
  viewMode: "grid" | "list";
  countryCode: CountryCode;
  onDelete: (id: string, imageUrl: string) => void;
  onWearToday: (id: string) => void;
};

const WardrobeItemCard = ({
  item,
  viewMode,
  countryCode,
  onDelete,
  onWearToday,
}: WardrobeItemCardProps) => {
  const isOverworn = (item.wear_count || 0) > 8;
  const needsReplacement = item.wear_condition === "needs_replacement" || item.wear_condition === "worn";
  const countryConfig = getCountryConfig(countryCode);

  const getOverwornMessage = () => {
    return "Worn frequently — consider resting it";
  };

  const getConditionMessage = () => {
    return "Shows signs of wear — consider retiring";
  };

  if (viewMode === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-4 flex gap-4 items-center">
          <div className="w-20 h-20 rounded-lg overflow-hidden bg-black/20 flex-shrink-0">
            <img
              src={item.image_url}
              alt={item.item_type}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-white font-bold">{item.item_type}</h3>
              {item.category && (
                <Badge variant="secondary" className="bg-purple-500/30 text-purple-100">
                  {item.category}
                </Badge>
              )}
              {isOverworn && (
                <Badge variant="destructive" className="animate-pulse">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Overworn
                </Badge>
              )}
            </div>
            <div className="text-purple-200 text-sm flex flex-wrap gap-2 mt-1">
              {item.color && <span>Color: {item.color}</span>}
              {item.brand && <span>• {item.brand}</span>}
              {item.wear_count !== undefined && (
                <span>• Worn {item.wear_count}x</span>
              )}
            </div>
            {(isOverworn || needsReplacement) && (
              <p className="text-yellow-400 text-xs mt-1">
                {isOverworn ? getOverwornMessage() : getConditionMessage()}
              </p>
            )}
          </div>

          <div className="flex gap-2 flex-shrink-0">
            <Button
              onClick={() => onWearToday(item.id)}
              size="sm"
              className="bg-green-500/80 hover:bg-green-600"
            >
              <Calendar className="h-4 w-4" />
            </Button>
            <Button
              onClick={() => onDelete(item.id, item.image_url)}
              variant="destructive"
              size="sm"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-white/10 backdrop-blur-lg border-white/20 overflow-hidden group relative h-full">
        {/* Overworn/Condition Badge */}
        {(isOverworn || needsReplacement) && (
          <div className="absolute top-2 right-2 z-10">
            <Badge variant="destructive" className="animate-pulse">
              <AlertTriangle className="h-3 w-3 mr-1" />
              {isOverworn ? "Overworn" : "Worn Out"}
            </Badge>
          </div>
        )}

        <div className="aspect-square overflow-hidden bg-black/20">
          <img
            src={item.image_url}
            alt={item.item_type}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-white font-bold text-lg">{item.item_type}</h3>
            {item.category && (
              <Badge variant="secondary" className="bg-purple-500/30 text-purple-100 text-xs">
                {item.category}
              </Badge>
            )}
          </div>

          <div className="text-purple-200 text-sm space-y-1 mt-2">
            {item.color && <p>Color: {item.color}</p>}
            {item.brand && <p>Brand: {item.brand}</p>}
            {item.style && <p>Style: {item.style}</p>}
            {item.wear_count !== undefined && (
              <p className="flex items-center gap-1">
                <ShirtIcon className="h-3 w-3" />
                Worn {item.wear_count}x this month
              </p>
            )}
          </div>

          {/* Color swatches */}
          {item.hex_colors && item.hex_colors.length > 0 && (
            <div className="flex gap-1 mt-2">
              {item.hex_colors.slice(0, 4).map((hex, i) => (
                <div
                  key={i}
                  className="w-5 h-5 rounded-full border border-white/30"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}

          {/* Warning message */}
          {(isOverworn || needsReplacement) && (
            <p className="text-yellow-400 text-xs mt-2 p-2 bg-yellow-500/10 rounded">
              {isOverworn ? getOverwornMessage() : getConditionMessage()}
            </p>
          )}

          <div className="flex gap-2 mt-4">
            <Button
              onClick={() => onWearToday(item.id)}
              size="sm"
              className="flex-1 bg-green-500/80 hover:bg-green-600"
            >
              <Calendar className="mr-1 h-4 w-4" />
              Wear Today
            </Button>
            <Button
              onClick={() => onDelete(item.id, item.image_url)}
              variant="destructive"
              size="sm"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default WardrobeItemCard;
