import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WardrobeItem } from "./WardrobeItemCard";

type Wardrobe360ViewProps = {
  items: WardrobeItem[];
  onDelete: (id: string, imageUrl: string) => void;
  onWearToday: (id: string) => void;
};

const Wardrobe360View = ({ items, onDelete, onWearToday }: Wardrobe360ViewProps) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  const total = items.length;
  const prev = () => setActiveIndex((i) => (i - 1 + total) % total);
  const next = () => setActiveIndex((i) => (i + 1) % total);

  // Show 5 items in carousel: -2, -1, 0, +1, +2
  const getOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const activeItem = items[activeIndex];
  const isOverworn = (activeItem.wear_count || 0) > 8;

  return (
    <div className="w-full">
      {/* 360° Carousel Stage */}
      <div
        className="relative h-[420px] md:h-[500px] flex items-center justify-center overflow-hidden mb-6"
        style={{ perspective: "1200px" }}
      >
        {items.map((item, index) => {
          const offset = getOffset(index);
          const absOffset = Math.abs(offset);
          if (absOffset > 2) return null;

          const translateX = offset * 180;
          const rotateY = offset * -25;
          const scale = 1 - absOffset * 0.15;
          const opacity = 1 - absOffset * 0.3;
          const zIndex = 10 - absOffset;

          return (
            <button
              key={item.id}
              onClick={() => setActiveIndex(index)}
              className="absolute transition-all duration-500 ease-out cursor-pointer"
              style={{
                transform: `translateX(${translateX}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex,
                transformStyle: "preserve-3d",
              }}
            >
              <div className="w-56 h-72 md:w-64 md:h-80 rounded-2xl overflow-hidden shadow-2xl bg-white/10 backdrop-blur-lg border border-white/20">
                <img
                  src={item.image_url}
                  alt={item.item_type}
                  className="w-full h-full object-cover"
                  draggable={false}
                  referrerPolicy="no-referrer"
                />
              </div>
            </button>
          );
        })}

        {/* Nav arrows */}
        <Button
          onClick={prev}
          size="icon"
          className="absolute left-2 md:left-8 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-lg"
        >
          <ChevronLeft className="h-6 w-6 text-white" />
        </Button>
        <Button
          onClick={next}
          size="icon"
          className="absolute right-2 md:right-8 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-lg"
        >
          <ChevronRight className="h-6 w-6 text-white" />
        </Button>
      </div>

      {/* Active Item Details */}
      <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-5 max-w-xl mx-auto">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-white font-bold text-xl">{activeItem.item_type}</h3>
              {activeItem.category && (
                <Badge variant="secondary" className="bg-purple-500/30 text-purple-100">
                  {activeItem.category}
                </Badge>
              )}
              {isOverworn && (
                <Badge variant="destructive" className="animate-pulse">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Overworn
                </Badge>
              )}
            </div>
            <div className="text-purple-200 text-sm flex flex-wrap gap-x-3 mt-1">
              {activeItem.color && <span>Color: {activeItem.color}</span>}
              {activeItem.brand && <span>Brand: {activeItem.brand}</span>}
              {activeItem.wear_count !== undefined && <span>Worn {activeItem.wear_count}x</span>}
            </div>
          </div>
          <span className="text-purple-200 text-sm whitespace-nowrap">
            {activeIndex + 1} / {total}
          </span>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => onWearToday(activeItem.id)}
            className="flex-1 bg-green-500/80 hover:bg-green-600"
          >
            <Calendar className="mr-2 h-4 w-4" />
            Wear Today
          </Button>
          <Button
            onClick={() => onDelete(activeItem.id, activeItem.image_url)}
            variant="destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </Card>

      {/* Dot indicators */}
      {total <= 12 && (
        <div className="flex justify-center gap-1.5 mt-4">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === activeIndex ? "w-6 bg-white" : "w-2 bg-white/40"
              }`}
              aria-label={`Go to item ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wardrobe360View;
