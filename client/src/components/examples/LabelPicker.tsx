import { useState } from "react";
import LabelPicker from "../LabelPicker";

const mockLabels = [
  { id: "1", name: "Work", color: "#4285f4" },
  { id: "2", name: "Personal", color: "#ea4335" },
  { id: "3", name: "Important", color: "#fbbc04" },
  { id: "4", name: "Archive", color: "#34a853" },
];

export default function LabelPickerExample() {
  const [selectedLabels, setSelectedLabels] = useState<string[]>(["1", "3"]);

  return (
    <LabelPicker
      selectedLabels={selectedLabels}
      onChange={setSelectedLabels}
      availableLabels={mockLabels}
    />
  );
}
