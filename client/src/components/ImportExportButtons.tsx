import { Upload, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef } from "react";

interface ImportExportButtonsProps {
  onImport: (file: File) => void;
  onExport: () => void;
}

export default function ImportExportButtons({ onImport, onExport }: ImportExportButtonsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="flex gap-2">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".xml"
        className="hidden"
        data-testid="input-file-upload"
      />
      <Button
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        data-testid="button-import"
      >
        <Upload className="mr-2 h-4 w-4" />
        Import XML
      </Button>
      <Button variant="outline" onClick={onExport} data-testid="button-export">
        <Download className="mr-2 h-4 w-4" />
        Export XML
      </Button>
    </div>
  );
}
