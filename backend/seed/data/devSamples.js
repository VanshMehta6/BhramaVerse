// DEV-ONLY extra quiz questions for manual testing. Loaded only with `npm run seed:dev` and never in production.
module.exports = {
  quiz: [
    { key: 'dev-q-1', category: 'cosmic', difficulty: 'easy', question: '[DEV] Which planet do we live on?', options: ['Mars', 'Earth', 'Venus'], correctIndex: 1, explanation: 'Dev sample question.' },
    { key: 'dev-q-2', category: 'spiritual', difficulty: 'easy', question: '[DEV] Which syllable is called praṇava?', options: ['Oṃ', 'Lam', 'Ram'], correctIndex: 0, explanation: 'Dev sample question.' },
  ],
};
