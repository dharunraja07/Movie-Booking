const Movie = require('../../src/models/Movie');

describe('Movie model', () => {
  test('allows the supported movie languages and rejects unsupported values', async () => {
    const supportedLanguages = ['Tamil', 'English', 'Hindi', 'Telugu', 'Malayalam', 'Kannada'];

    for (const language of supportedLanguages) {
      const error = await new Movie({ language })
        .validate()
        .catch((validationError) => validationError);
      expect(error?.errors.language).toBeUndefined();
    }

    const error = await new Movie({ language: 'French' })
      .validate()
      .catch((validationError) => validationError);
    expect(error.errors.language).toBeDefined();
  });

  test('does not use the movie language field as MongoDB text-index language override', () => {
    const textIndex = Movie.schema.indexes().find(([fields]) => fields.title === 'text');

    expect(textIndex[1]).toMatchObject({
      default_language: 'none',
      language_override: 'textIndexLanguage',
    });
  });
});
