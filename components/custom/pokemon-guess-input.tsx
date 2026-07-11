import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

interface PokemonGuessInputProps {
  value: string;
  isSubmitting: boolean;
  isSuggestionsVisible: boolean;
  suggestions: string[];
  onValueChange: (value: string) => void;
  onSuggestionsVisibilityChange: (visible: boolean) => void;
}

export function PokemonGuessInput({
  value,
  isSubmitting,
  isSuggestionsVisible,
  suggestions,
  onValueChange,
  onSuggestionsVisibilityChange,
}: PokemonGuessInputProps) {
  const handleSelection = (selectedValue: string | null | undefined) => {
    const nextValue = selectedValue ?? "";
    onValueChange(nextValue);
    onSuggestionsVisibilityChange(false);
  };

  const handleInputChange = (nextValue: string) => {
    onValueChange(nextValue);
    onSuggestionsVisibilityChange(nextValue.trim().length > 0);
  };

  return (
    <div className="flex items-start gap-2">
      <div className="w-70">
        <Combobox
          value={value}
          inputValue={value}
          open={isSuggestionsVisible}
          onOpenChange={onSuggestionsVisibilityChange}
          onValueChange={handleSelection}
          onInputValueChange={handleInputChange}>
          <ComboboxInput
            id="pokemon-guess"
            placeholder="Start typing a Pokémon name"
            autoComplete="off"
            className="w-full"
            onFocus={() => {
              if (value.trim()) {
                onSuggestionsVisibilityChange(true);
              }
            }}
            onBlur={() => onSuggestionsVisibilityChange(false)}
          />
          {suggestions.length > 0 ? (
            <ComboboxContent>
              <ComboboxList>
                {suggestions.map((name) => (
                  <ComboboxItem key={name} value={name}>
                    {name}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          ) : (
            <ComboboxContent>
              <ComboboxList>
                {[
                  "eevee",
                  "lucario",
                  "gardevoir",
                  "dragonite",
                  "pikachu",
                  "charizard",
                ].map((name) => (
                  <ComboboxItem key={name} value={name}>
                    {name}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          )}
        </Combobox>
      </div>
      <Button type="submit" disabled={isSubmitting} className="mt-0">
        {isSubmitting ? "Checking..." : "Submit Guess"}
      </Button>
    </div>
  );
}
