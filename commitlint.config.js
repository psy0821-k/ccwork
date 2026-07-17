module.exports = {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'body-min-lines': (parsed, when = 'always', value = 2) => {
          const lines = (parsed.body || '').split('\n').filter((line) => line.trim() !== '');
          const passed = lines.length >= value;
          return [
            when === 'always' ? passed : !passed,
            `본문은 최소 ${value}줄 이상 작성해야 합니다`,
          ];
        },
      },
    },
  ],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'build',
        'chore',
        'ci',
        'docs',
        'feat',
        'fix',
        'perf',
        'refactor',
        'revert',
        'style',
        'test',
      ],
    ],
    'body-empty': [2, 'never'],
    'body-min-lines': [2, 'always', 2],

    'subject-max-length': [2, 'always', 50],
    'subject-case': [2, 'always', 'lower-case'],
    'subject-full-stop': [2, 'never', '.'],
  },
};
