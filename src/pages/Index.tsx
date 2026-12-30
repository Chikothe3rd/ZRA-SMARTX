import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import ValidationResults from '@/components/ValidationResults';
import { ValidationHistory } from '@/components/ValidationHistory';
import { Button } from '@/components/ui/button';
import { processFile, generateDownloadZip, ProcessedFile } from '@/lib/fileProcessing';
import { useValidationHistory } from '@/hooks/useValidationHistory';
import { getValidationStats } from '@/lib/validation';
import { toast } from 'sonner';

const CHECKS = [
  ['TPIN', 'Must be 10 digits'],
  ['Dates', 'Rewritten as YYYY-MM-DD'],
  ['VAT', 'Compared with the 16% standard rate'],
  ['Totals', 'Net plus VAT must equal the total'],
  ['Required fields', 'Nothing left blank'],
  ['Duplicates', 'The same invoice number used twice'],
];

/** The front page shows what the tool does: one invoice, before and after. */
const EXAMPLE: { field: string; before: string; after?: string }[] = [
  { field: 'Date', before: '15/10/2025', after: '2025-10-15' },
  { field: 'Net amount', before: 'K1,000.00', after: '1000.00' },
  { field: 'VAT at 16%', before: '160.00' },
  { field: 'Total', before: '1150.00', after: '1160.00' },
];

const Index = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
  const { history, addToHistory, clearHistory, removeItem } = useValidationHistory();

  const handleFilesSelected = async (files: File[]) => {
    setIsProcessing(true);
    try {
      const results = await Promise.all(files.map(processFile));
      setProcessedFiles(results);
      results.forEach(result => addToHistory({
        fileName: result.name,
        fileType: result.type,
        stats: getValidationStats(result.result),
        issues: result.result.issues,
      }));
      window.scrollTo(0, 0);
    } catch (error) {
      toast.error('That file could not be checked', {
        description: error instanceof Error ? error.message : 'Make sure it is a CSV, JSON or XML file.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const trySample = async () => {
    try {
      const response = await fetch('/samples/sample_invoice_broken.csv');
      if (!response.ok) throw new Error('The sample could not be loaded.');
      await handleFilesSelected([new File([await response.text()], 'sample_invoice.csv', { type: 'text/csv' })]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'The sample could not be loaded.');
    }
  };

  const handleDownload = async (format: 'original' | 'xml' | 'csv' | 'json' = 'original') => {
    try {
      const url = URL.createObjectURL(await generateDownloadZip(processedFiles, format));
      const link = document.createElement('a');
      link.href = url;
      link.download = `corrected_invoices_${format}.zip`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('The download could not be created');
    }
  };

  return (
    <div className="min-h-screen">
      <header className="bg-primary text-primary-foreground">
        <div className="page flex items-baseline justify-between gap-6 py-4">
          <a href="/" className="text-lg font-bold">Invoice Checker</a>
          <span className="text-sm">Files never leave your browser</span>
        </div>
      </header>

      <main className="page py-12">
        {processedFiles.length > 0 ? (
          <ValidationResults processedFiles={processedFiles} onDownload={handleDownload} onReset={() => setProcessedFiles([])} />
        ) : (
          <>
            <div className="grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-start">
              <div className="space-y-6">
                <h1 className="max-w-[14ch] text-5xl font-extrabold leading-[1.05]">Fix invoice errors before you file</h1>
                <p className="max-w-[48ch] text-lg">
                  Check your Smart Invoice files against common Zambian VAT rules. You see every correction before you download it.
                </p>
                <FileUpload onFilesSelected={handleFilesSelected} isProcessing={isProcessing} />
                <p>
                  No file to hand?{' '}
                  <Button variant="link" className="h-auto p-0 text-base underline" onClick={trySample} disabled={isProcessing}>Try a sample with mistakes</Button>
                </p>
              </div>

              <figure className="invoice" aria-label="Example of a corrected invoice">
                <figcaption>
                  <strong>Invoice INV-0042</strong>
                  <span>TPIN 1002345678</span>
                </figcaption>
                <table>
                  <tbody>
                    {EXAMPLE.map(({ field, before, after }) => (
                      <tr key={field}>
                        <th scope="row">{field}</th>
                        <td>{after ? <><del>{before}</del> <ins>{after}</ins></> : before}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p>3 corrections</p>
              </figure>
            </div>

            <section className="mt-20">
              <h2 className="mb-4 text-2xl font-bold">What it checks</h2>
              <dl className="ledger">
                {CHECKS.map(([name, detail]) => <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>)}
              </dl>
            </section>

            {history.length > 0 && (
              <section className="mt-16">
                <ValidationHistory history={history} onClear={clearHistory} onRemove={removeItem} />
              </section>
            )}
          </>
        )}
      </main>

      <footer className="page border-t py-8 text-sm text-muted-foreground">
        A student project, not an official service of the Zambia Revenue Authority. Check the current rules before you submit.
      </footer>
    </div>
  );
};

export default Index;
