// ts-jest wrapper for the e2e config. The generated Prisma client is ESM and
// uses `import.meta.url`, which is a syntax error once ts-jest emits CJS.
// Rewrite it to the CJS equivalent before ts-jest compiles the file.
const { TsJestTransformer } = require('ts-jest');

class ImportMetaTransformer extends TsJestTransformer {
  process(sourceText, sourcePath, options) {
    const patched = sourceText.replace(
      /import\.meta\.url/g,
      "require('node:url').pathToFileURL(__filename).href",
    );
    return super.process(patched, sourcePath, options);
  }
  async processAsync(sourceText, sourcePath, options) {
    const patched = sourceText.replace(
      /import\.meta\.url/g,
      "require('node:url').pathToFileURL(__filename).href",
    );
    return super.processAsync(patched, sourcePath, options);
  }
}

module.exports = {
  createTransformer: (tsJestConfig) => new ImportMetaTransformer(tsJestConfig),
};
