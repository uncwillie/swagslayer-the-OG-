import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type WardrobeFiltersProps = {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  colorFilter: string;
  setColorFilter: (color: string) => void;
};

const WardrobeFilters = ({
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  colorFilter,
  setColorFilter,
}: WardrobeFiltersProps) => {
  return (
    <div className="flex flex-col md:flex-row gap-3 mb-6">
      {/* Search */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-300" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search items..."
          className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-purple-300"
        />
      </div>

      {/* Category Filter */}
      <Select value={categoryFilter} onValueChange={setCategoryFilter}>
        <SelectTrigger className="w-full md:w-40 bg-white/10 border-white/20 text-white">
          <Filter className="h-4 w-4 mr-2" />
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          <SelectItem value="tops">Tops</SelectItem>
          <SelectItem value="bottoms">Bottoms</SelectItem>
          <SelectItem value="shoes">Shoes</SelectItem>
          <SelectItem value="accessories">Accessories</SelectItem>
          <SelectItem value="outerwear">Outerwear</SelectItem>
          <SelectItem value="dresses">Dresses</SelectItem>
        </SelectContent>
      </Select>

      {/* Color Filter */}
      <Select value={colorFilter} onValueChange={setColorFilter}>
        <SelectTrigger className="w-full md:w-40 bg-white/10 border-white/20 text-white">
          <SelectValue placeholder="Color" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Colors</SelectItem>
          <SelectItem value="black">Black</SelectItem>
          <SelectItem value="white">White</SelectItem>
          <SelectItem value="red">Red</SelectItem>
          <SelectItem value="blue">Blue</SelectItem>
          <SelectItem value="green">Green</SelectItem>
          <SelectItem value="yellow">Yellow</SelectItem>
          <SelectItem value="pink">Pink</SelectItem>
          <SelectItem value="purple">Purple</SelectItem>
          <SelectItem value="orange">Orange</SelectItem>
          <SelectItem value="brown">Brown</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default WardrobeFilters;
