export function downloadBlob(blob: Blob, filename: string): string {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  const mb = (blob.size / 1048576).toFixed(1);
  return `Saved ${filename} (${mb} MB).`;
}
