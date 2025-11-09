import ImportExportButtons from "../ImportExportButtons";

export default function ImportExportButtonsExample() {
  return (
    <ImportExportButtons
      onImport={(file) => console.log("Import file:", file.name)}
      onExport={() => console.log("Export clicked")}
    />
  );
}
