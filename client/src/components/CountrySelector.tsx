import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COUNTRY_CONFIGS, CountryCode } from "@/lib/countrySlang";

type CountrySelectorProps = {
  value: CountryCode;
  onChange: (value: CountryCode) => void;
  className?: string;
};

const CountrySelector = ({ value, onChange, className = "" }: CountrySelectorProps) => {
  const selectedCountry = COUNTRY_CONFIGS.find(c => c.code === value);

  return (
    <Select value={value} onValueChange={(v) => onChange(v as CountryCode)}>
      <SelectTrigger className={`bg-white/10 border-white/20 text-white w-[180px] ${className}`}>
        <SelectValue>
          {selectedCountry && (
            <span className="flex items-center gap-2">
              <span>{selectedCountry.flag}</span>
              <span className="truncate">{selectedCountry.name}</span>
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-[300px]">
        {COUNTRY_CONFIGS.map((country) => (
          <SelectItem key={country.code} value={country.code}>
            <span className="flex items-center gap-2">
              <span>{country.flag}</span>
              <span>{country.name}</span>
              {country.hasSlang && <span className="text-xs text-muted-foreground">(slang)</span>}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default CountrySelector;
