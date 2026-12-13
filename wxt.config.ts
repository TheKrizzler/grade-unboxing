import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'Grade Unboxing',
    description:
      'Hide numeric/letter grades on studentweb and replace them with a CS:GO-style case-opening animation.',
    browser_specific_settings: {
      gecko: {
        id: 'grade-unboxing@example.com',
        strict_min_version: '142.0',
        data_collection_permissions: {
          required: ['none'],
        },
      },
    },
    web_accessible_resources: [
      {
        resources: ['assets/grades/*'],
        matches: ['https://fsweb.no/*'],
      },
    ],
  },
});
