import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, Trash2, RefreshCw, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { parseExcelRateFile, parseCSVRateFile, ParsedLCLRate, ParseResult } from '@/lib/lcl-rate-parser';

interface UploadResult {
  fileName: string;
  type: 'import' | 'export';
  ratesCount: number;
  uploadedAt: Date;
  status: 'active' | 'expired';
  validFrom?: string;
  validTo?: string;
  rates: ParsedLCLRate[];
}

export function LCLRateUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [lastParseResult, setLastParseResult] = useState<ParseResult | null>(null);
  const [uploadHistory, setUploadHistory] = useState<UploadResult[]>([
    {
      fileName: 'Amass_USA_LCL_Rate_Agreement_2025_Validity_1201_to_1214.xlsx',
      type: 'import',
      ratesCount: 166,
      uploadedAt: new Date('2025-12-01'),
      status: 'active',
      validFrom: '12/01/2025',
      validTo: '12/14/2025',
      rates: [],
    },
    {
      fileName: 'Amass_USA_LCL_Export_Rate_Agreement_2025_Validity_120125_to_123125.xlsx',
      type: 'export',
      ratesCount: 85,
      uploadedAt: new Date('2025-12-01'),
      status: 'active',
      validFrom: '12/01/2025',
      validTo: '12/31/2025',
      rates: [],
    },
  ]);
  const [previewRates, setPreviewRates] = useState<ParsedLCLRate[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
    const isCSV = file.name.endsWith('.csv');
    
    if (!isExcel && !isCSV) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload an Excel (.xlsx) or CSV file.',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setLastParseResult(null);

    try {
      // Show initial progress
      setUploadProgress(20);
      
      // Parse the file
      const result = isExcel 
        ? await parseExcelRateFile(file)
        : await parseCSVRateFile(file);
      
      setUploadProgress(80);
      setLastParseResult(result);
      
      if (!result.success) {
        toast({
          title: 'Parse failed',
          description: result.error || 'Failed to parse the rate file.',
          variant: 'destructive',
        });
        setUploadProgress(100);
        return;
      }

      setUploadProgress(100);

      // Add to upload history
      const newUpload: UploadResult = {
        fileName: file.name,
        type: result.type,
        ratesCount: result.rates.length,
        uploadedAt: new Date(),
        status: 'active',
        validFrom: result.validFrom,
        validTo: result.validTo,
        rates: result.rates,
      };

      setUploadHistory(prev => [newUpload, ...prev]);

      toast({
        title: 'Rate file uploaded successfully',
        description: `Parsed ${result.rates.length} ${result.type} rates from ${file.name}`,
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: 'Failed to parse the rate file. Please check the format.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && fileInputRef.current) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      fileInputRef.current.files = dataTransfer.files;
      handleFileSelect({ target: { files: dataTransfer.files } } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const removeUpload = (index: number) => {
    setUploadHistory(prev => prev.filter((_, i) => i !== index));
    toast({
      title: 'Rate file removed',
      description: 'The rate file has been removed from the system.',
    });
  };

  const viewRates = (rates: ParsedLCLRate[]) => {
    setPreviewRates(rates);
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Rate File
          </CardTitle>
          <CardDescription>
            Upload Amass rate agreement files (Excel or CSV) to update the LCL rate database
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer bg-muted/20"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileSelect}
            />
            
            {isUploading ? (
              <div className="space-y-4">
                <RefreshCw className="h-12 w-12 text-primary mx-auto animate-spin" />
                <p className="text-muted-foreground">Parsing rate file...</p>
                <Progress value={uploadProgress} className="w-64 mx-auto" />
                <p className="text-xs text-muted-foreground">
                  {uploadProgress < 50 ? 'Reading file...' : 
                   uploadProgress < 80 ? 'Extracting rates...' : 
                   'Validating data...'}
                </p>
              </div>
            ) : (
              <>
                <FileSpreadsheet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium mb-2">Drop rate file here or click to upload</p>
                <p className="text-sm text-muted-foreground">
                  Supports Amass Excel (.xlsx) and CSV files
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Automatically detects import/export rate format
                </p>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Parse Result */}
      {lastParseResult && (
        <Alert variant={lastParseResult.success ? 'default' : 'destructive'}>
          {lastParseResult.success ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertTitle>
            {lastParseResult.success ? 'File parsed successfully' : 'Parse failed'}
          </AlertTitle>
          <AlertDescription>
            {lastParseResult.success ? (
              <span>
                Found {lastParseResult.rates.length} {lastParseResult.type} rate entries.
                {lastParseResult.validFrom && lastParseResult.validTo && (
                  <span className="ml-1">
                    Valid: {lastParseResult.validFrom} - {lastParseResult.validTo}
                  </span>
                )}
              </span>
            ) : (
              lastParseResult.error
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Upload History */}
      <Card>
        <CardHeader>
          <CardTitle>Active Rate Agreements</CardTitle>
          <CardDescription>
            Currently loaded rate files used for quoting
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {uploadHistory.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No rate files uploaded yet</p>
              </div>
            ) : (
              uploadHistory.map((upload, index) => (
                <div
                  key={`${upload.fileName}-${index}`}
                  className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium text-sm">{upload.fileName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant={upload.type === 'import' ? 'default' : 'secondary'}>
                          {upload.type === 'import' ? 'Import Rates' : 'Export Rates'}
                        </Badge>
                        <Badge variant={upload.status === 'active' ? 'outline' : 'destructive'}>
                          {upload.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {upload.ratesCount} rates
                        </span>
                        {upload.validFrom && upload.validTo && (
                          <span className="text-xs text-muted-foreground">
                            • Valid: {upload.validFrom} - {upload.validTo}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {upload.rates.length > 0 && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => viewRates(upload.rates)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh]">
                          <DialogHeader>
                            <DialogTitle>Parsed Rates - {upload.fileName}</DialogTitle>
                          </DialogHeader>
                          <ScrollArea className="h-[60vh]">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>POL</TableHead>
                                  <TableHead>POD</TableHead>
                                  <TableHead>Country</TableHead>
                                  <TableHead>Region</TableHead>
                                  <TableHead>Rate (W/M)</TableHead>
                                  <TableHead>CBM Range</TableHead>
                                  <TableHead>Frequency</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {upload.rates.slice(0, 100).map((rate, i) => (
                                  <TableRow key={rate.id || i}>
                                    <TableCell className="font-medium">{rate.pol}</TableCell>
                                    <TableCell>{rate.pod}</TableCell>
                                    <TableCell>{rate.country}</TableCell>
                                    <TableCell>{rate.region}</TableCell>
                                    <TableCell>${rate.rate}</TableCell>
                                    <TableCell>{rate.cbmRange || '-'}</TableCell>
                                    <TableCell>{rate.frequency}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                            {upload.rates.length > 100 && (
                              <p className="text-sm text-muted-foreground text-center py-4">
                                Showing first 100 of {upload.rates.length} rates
                              </p>
                            )}
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeUpload(index)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}