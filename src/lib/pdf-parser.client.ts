'use client';

export async function parsePdf(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist/build/pdf');
  const pdfjsWorker = await import('pdfjs-dist/build/pdf.worker.min.mjs');

  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker.default;

  const loadingTask = pdfjsLib.getDocument(await file.arrayBuffer());
  const pdf = await loadingTask.promise;

  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    fullText += pageText + '\n';
  }

  return fullText;
}
