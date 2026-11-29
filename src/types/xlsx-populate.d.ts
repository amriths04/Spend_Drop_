declare module 'xlsx-populate/browser/xlsx-populate.js' {
  interface Workbook {
    outputAsync(options: { type: 'arraybuffer' }): Promise<ArrayBuffer>;
  }

  const XlsxPopulate: {
    fromDataAsync(data: ArrayBuffer | Uint8Array, options: { password: string }): Promise<Workbook>;
  };

  export default XlsxPopulate;
}
