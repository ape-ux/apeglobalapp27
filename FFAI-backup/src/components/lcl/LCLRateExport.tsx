import { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from '@/hooks/use-toast';
import { getUniquePOLs, getUniquePODs, lclRates, LCLRate } from '@/data/lcl-rates';
import { lclExportRates, getExportUniquePOLs, getExportUniquePODs, LCLExportRate } from '@/data/lcl-export-rates';
import jsPDF from 'jspdf';

type ExportFormat = 'excel' | 'csv' | 'pdf';
type RateType = 'import' | 'export' | 'all';

export function LCLRateExport() {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('excel');
  const [rateType, setRateType] = useState<RateType>('all');
  const [selectedPOL, setSelectedPOL] = useState<string>('all');
  const [selectedPOD, setSelectedPOD] = useState<string>('all');
  const [includeSchedules, setIncludeSchedules] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  // Get unique POLs/PODs based on rate type
  const getPOLOptions = () => {
    if (rateType === 'import') return getUniquePOLs();
    if (rateType === 'export') return getExportUniquePOLs();
    return [...new Set([...getUniquePOLs(), ...getExportUniquePOLs()])].sort();
  };

  const getPODOptions = () => {
    if (rateType === 'import') return getUniquePODs();
    if (rateType === 'export') return getExportUniquePODs();
    return [...new Set([...getUniquePODs(), ...getExportUniquePODs()])].sort();
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Filter rates based on selection
      let filteredImportRates = rateType !== 'export' ? lclRates : [];
      let filteredExportRates = rateType !== 'import' ? lclExportRates : [];

      if (selectedPOL !== 'all') {
        filteredImportRates = filteredImportRates.filter(r => r.pol === selectedPOL);
        filteredExportRates = filteredExportRates.filter(r => r.pol === selectedPOL);
      }

      if (selectedPOD !== 'all') {
        filteredImportRates = filteredImportRates.filter(r => r.pod === selectedPOD);
        filteredExportRates = filteredExportRates.filter(r => r.pod === selectedPOD);
      }

      const totalRates = filteredImportRates.length + filteredExportRates.length;

      if (totalRates === 0) {
        toast({
          title: 'No rates found',
          description: 'No rates match your selected filters.',
          variant: 'destructive',
        });
        setIsExporting(false);
        return;
      }

      // Generate export content
      if (exportFormat === 'csv') {
        const csvContent = generateCSV(filteredImportRates, filteredExportRates, includeSchedules);
        downloadFile(csvContent, 'lcl-rates-export.csv', 'text/csv');
      } else if (exportFormat === 'excel') {
        const csvContent = generateCSV(filteredImportRates, filteredExportRates, includeSchedules);
        downloadFile(csvContent, 'lcl-rates-export.csv', 'text/csv');
      } else if (exportFormat === 'pdf') {
        generatePDF(filteredImportRates, filteredExportRates, includeSchedules, rateType);
      }

      toast({
        title: 'Export successful',
        description: `Exported ${totalRates} rates to ${exportFormat.toUpperCase()} format.`,
      });
    } catch {
      toast({
        title: 'Export failed',
        description: 'An error occurred while exporting rates.',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5" />
          Export Rates
        </CardTitle>
        <CardDescription>
          Download rate comparison sheets for customer quotes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Export Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label>Rate Type</Label>
            <Select value={rateType} onValueChange={(v) => setRateType(v as RateType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Rates</SelectItem>
                <SelectItem value="import">Import Rates Only</SelectItem>
                <SelectItem value="export">Export Rates Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Port of Loading</Label>
            <Select value={selectedPOL} onValueChange={setSelectedPOL}>
              <SelectTrigger>
                <SelectValue placeholder="All ports" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ports</SelectItem>
                {getPOLOptions().map(pol => (
                  <SelectItem key={pol} value={pol}>{pol}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Port of Discharge</Label>
            <Select value={selectedPOD} onValueChange={setSelectedPOD}>
              <SelectTrigger>
                <SelectValue placeholder="All ports" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ports</SelectItem>
                {getPODOptions().map(pod => (
                  <SelectItem key={pod} value={pod}>{pod}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Export Format</Label>
            <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as ExportFormat)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="excel">Excel (.csv)</SelectItem>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="pdf">PDF</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Additional Options */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="includeSchedules"
            checked={includeSchedules}
            onCheckedChange={(checked) => setIncludeSchedules(checked as boolean)}
          />
          <Label htmlFor="includeSchedules" className="cursor-pointer">
            Include sailing schedules (import rates only)
          </Label>
        </div>

        {/* Export Preview */}
        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Export Preview</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Rate Type</p>
              <p className="font-medium capitalize">{rateType === 'all' ? 'Import & Export' : rateType}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Origin Filter</p>
              <p className="font-medium">{selectedPOL === 'all' ? 'All ports' : selectedPOL}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Destination Filter</p>
              <p className="font-medium">{selectedPOD === 'all' ? 'All ports' : selectedPOD}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Format</p>
              <p className="font-medium uppercase">{exportFormat}</p>
            </div>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex gap-3">
          <Button onClick={handleExport} disabled={isExporting} className="flex-1">
            {exportFormat === 'excel' && <FileSpreadsheet className="h-4 w-4 mr-2" />}
            {exportFormat === 'csv' && <FileText className="h-4 w-4 mr-2" />}
            {exportFormat === 'pdf' && <FileText className="h-4 w-4 mr-2" />}
            {isExporting ? 'Exporting...' : `Export to ${exportFormat.toUpperCase()}`}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Generate PDF using jsPDF
function generatePDF(
  importRates: LCLRate[],
  exportRates: LCLExportRate[],
  includeSchedules: boolean,
  rateType: RateType
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  let y = 20;

  // Helper function to add new page if needed
  const checkPageBreak = (height: number) => {
    if (y + height > 280) {
      doc.addPage();
      y = 20;
    }
  };

  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('LCL Rate Quote', pageWidth / 2, y, { align: 'center' });
  y += 10;

  // Subheader
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text('Freight Flow Marketplace - Professional Rate Quote', pageWidth / 2, y, { align: 'center' });
  y += 8;

  // Date
  doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })}`, pageWidth / 2, y, { align: 'center' });
  y += 15;

  doc.setTextColor(0);

  // Summary box
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 20, 3, 3, 'F');
  y += 8;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Quote Summary', margin + 5, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  const typeLabel = rateType === 'all' ? 'Import & Export' : rateType.charAt(0).toUpperCase() + rateType.slice(1);
  const totalRates = importRates.length + exportRates.length;
  doc.text(`Rate Type: ${typeLabel}  |  Total Rates: ${totalRates}  |  Validity: Current Period`, margin + 5, y);
  y += 15;

  // Import Rates Section
  if (importRates.length > 0) {
    checkPageBreak(30);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 102, 204);
    doc.text('Import Rates', margin, y);
    y += 8;
    doc.setTextColor(0);

    // Table header
    doc.setFillColor(0, 102, 204);
    doc.rect(margin, y, pageWidth - margin * 2, 8, 'F');
    y += 5.5;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255);
    
    const importHeaders = ['Country', 'POL', 'POD', 'Service', '$/CBM', '$/TON', 'Transit'];
    const importColWidths = [28, 32, 32, 45, 18, 18, 16];
    let x = margin + 2;
    importHeaders.forEach((header, i) => {
      doc.text(header, x, y);
      x += importColWidths[i];
    });
    y += 5;
    doc.setTextColor(0);

    // Table rows
    doc.setFont('helvetica', 'normal');
    let rowIndex = 0;
    
    importRates.forEach((rate) => {
      checkPageBreak(10);
      
      // Alternating row colors
      if (rowIndex % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(margin, y - 4, pageWidth - margin * 2, 7, 'F');
      }
      
      x = margin + 2;
      const transitDays = rate.sailings.length > 0 ? `${rate.sailings[0].transitDays}d` : '-';
      const rowData = [
        rate.country.substring(0, 12),
        rate.pol.substring(0, 14),
        rate.pod.substring(0, 14),
        rate.service.substring(0, 22),
        `$${rate.perCbm}`,
        `$${rate.perTon}`,
        transitDays
      ];
      
      rowData.forEach((cell, i) => {
        doc.text(cell, x, y);
        x += importColWidths[i];
      });
      y += 7;
      rowIndex++;

      // Include sailing schedules if enabled
      if (includeSchedules && rate.sailings.length > 0) {
        rate.sailings.forEach((sailing) => {
          checkPageBreak(6);
          doc.setFontSize(7);
          doc.setTextColor(100);
          doc.text(
            `    ↳ ${sailing.carrier}: Cut-off ${sailing.cutoff}, Departs ${sailing.departs}, Arrives ${sailing.arrives}`,
            margin + 5,
            y
          );
          y += 5;
          doc.setTextColor(0);
          doc.setFontSize(8);
        });
      }
    });
    y += 10;
  }

  // Export Rates Section
  if (exportRates.length > 0) {
    checkPageBreak(30);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 153, 76);
    doc.text('Export Rates', margin, y);
    y += 8;
    doc.setTextColor(0);

    // Table header
    doc.setFillColor(0, 153, 76);
    doc.rect(margin, y, pageWidth - margin * 2, 8, 'F');
    y += 5.5;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255);
    
    const exportHeaders = ['Region', 'Country', 'POL (US)', 'POD', 'Rate (W/M)', 'Frequency'];
    const exportColWidths = [25, 30, 35, 40, 28, 25];
    let x = margin + 2;
    exportHeaders.forEach((header, i) => {
      doc.text(header, x, y);
      x += exportColWidths[i];
    });
    y += 5;
    doc.setTextColor(0);

    // Table rows
    doc.setFont('helvetica', 'normal');
    let rowIndex = 0;
    
    exportRates.forEach((rate) => {
      checkPageBreak(8);
      
      // Alternating row colors
      if (rowIndex % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(margin, y - 4, pageWidth - margin * 2, 7, 'F');
      }
      
      x = margin + 2;
      const rowData = [
        rate.region.substring(0, 10),
        rate.country.substring(0, 14),
        rate.pol.substring(0, 16),
        rate.pod.substring(0, 18),
        `$${rate.rate}`,
        rate.frequency
      ];
      
      rowData.forEach((cell, i) => {
        doc.text(cell, x, y);
        x += exportColWidths[i];
      });
      y += 7;
      rowIndex++;
    });
    y += 10;
  }

  // Footer
  checkPageBreak(25);
  y = 270;
  doc.setDrawColor(200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(100);
  doc.text('Terms & Conditions:', margin, y);
  y += 4;
  doc.setFontSize(7);
  doc.text('• Rates are subject to space and equipment availability', margin, y);
  y += 3;
  doc.text('• Quoted rates are valid for the current period only', margin, y);
  y += 3;
  doc.text('• All rates are in USD and subject to applicable surcharges', margin, y);
  
  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, 290, { align: 'right' });
  }

  // Save the PDF
  doc.save('lcl-rate-quote.pdf');
}

// Helper function to generate CSV content
function generateCSV(importRates: LCLRate[], exportRates: LCLExportRate[], includeSchedules: boolean): string {
  const lines: string[] = [];
  
  // Header
  const headers = ['Type', 'Region', 'Country', 'POL', 'POD', 'Service', 'Rate/CBM', 'Rate/TON', 'Frequency'];
  if (includeSchedules) {
    headers.push('Carrier', 'Transit Days');
  }
  lines.push(headers.join(','));

  // Import rates
  importRates.forEach(rate => {
    if (includeSchedules && rate.sailings.length > 0) {
      rate.sailings.forEach(sailing => {
        lines.push([
          'Import',
          rate.region,
          rate.country,
          `"${rate.pol}"`,
          `"${rate.pod}"`,
          `"${rate.service}"`,
          rate.perCbm,
          rate.perTon,
          rate.frequency,
          sailing.carrier,
          sailing.transitDays,
        ].join(','));
      });
    } else {
      lines.push([
        'Import',
        rate.region,
        rate.country,
        `"${rate.pol}"`,
        `"${rate.pod}"`,
        `"${rate.service}"`,
        rate.perCbm,
        rate.perTon,
        rate.frequency,
        '',
        '',
      ].join(','));
    }
  });

  // Export rates
  exportRates.forEach(rate => {
    lines.push([
      'Export',
      rate.region,
      rate.country,
      `"${rate.pol}"`,
      `"${rate.pod}"`,
      'Standard',
      rate.rate,
      rate.rate,
      rate.frequency,
      '',
      '',
    ].join(','));
  });

  return lines.join('\n');
}

// Helper function to download file
function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
