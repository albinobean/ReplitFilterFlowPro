import { useState } from "react";
import { Check, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";

interface Label {
  id: string;
  name: string;
  color: string;
}

interface LabelPickerProps {
  selectedLabels: string[];
  onChange: (labelIds: string[]) => void;
  availableLabels: Label[];
}

export default function LabelPicker({ selectedLabels, onChange, availableLabels }: LabelPickerProps) {
  const [open, setOpen] = useState(false);

  const toggleLabel = (labelId: string) => {
    if (selectedLabels.includes(labelId)) {
      onChange(selectedLabels.filter((id) => id !== labelId));
    } else {
      onChange([...selectedLabels, labelId]);
    }
  };

  const selectedLabelObjects = availableLabels.filter((label) =>
    selectedLabels.includes(label.id)
  );

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="w-full justify-start" data-testid="button-label-picker">
            <Tag className="mr-2 h-4 w-4" />
            {selectedLabels.length > 0
              ? `${selectedLabels.length} label${selectedLabels.length > 1 ? "s" : ""} selected`
              : "Select labels"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0" align="start">
          <Command>
            <CommandInput placeholder="Search labels..." data-testid="input-search-labels" />
            <CommandList>
              <CommandEmpty>No labels found.</CommandEmpty>
              <CommandGroup>
                {availableLabels.map((label) => (
                  <CommandItem
                    key={label.id}
                    onSelect={() => toggleLabel(label.id)}
                    data-testid={`item-label-${label.id}`}
                  >
                    <Check
                      className={`mr-2 h-4 w-4 ${
                        selectedLabels.includes(label.id) ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <div
                      className="w-3 h-3 rounded-sm mr-2"
                      style={{ backgroundColor: label.color }}
                    />
                    <span>{label.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedLabelObjects.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedLabelObjects.map((label) => (
            <Badge key={label.id} variant="secondary" className="gap-2" data-testid={`badge-label-${label.id}`}>
              <div
                className="w-2 h-2 rounded-sm"
                style={{ backgroundColor: label.color }}
              />
              {label.name}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
