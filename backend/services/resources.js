// Registry of admin-manageable content resources. One place defines model, search fields, populate and sort.
const Chakra = require('../models/Chakra');
const SpiritualConcept = require('../models/SpiritualConcept');
const CosmicPhenomena = require('../models/CosmicPhenomena');
const Comparison = require('../models/Comparison');
const MeditationTechnique = require('../models/MeditationTechnique');
const TimelineEvent = require('../models/TimelineEvent');
const QuizQuestion = require('../models/QuizQuestion');
const KnowledgeSource = require('../models/KnowledgeSource');
const DailyInsight = require('../models/DailyInsight');

const resources = {
  chakras: { model: Chakra, label: 'chakra', search: ['sanskritName', 'englishName', 'description'], sort: 'number', slugFrom: 'englishName' },
  spiritual: { model: SpiritualConcept, label: 'spiritual concept', search: ['name', 'sanskritName', 'simpleExplanation'], sort: 'order name', slugFrom: 'name' },
  cosmic: { model: CosmicPhenomena, label: 'cosmic phenomenon', search: ['name', 'overview'], sort: 'order name', slugFrom: 'name' },
  comparisons: {
    model: Comparison, label: 'comparison', search: ['title', 'spiritualSummary', 'scientificSummary'], sort: 'title', slugFrom: 'title',
    populate: [{ path: 'spiritualConcept', select: 'name slug sanskritName' }, { path: 'cosmicPhenomenon', select: 'name slug category' }],
  },
  meditation: { model: MeditationTechnique, label: 'meditation technique', search: ['name', 'description'], sort: 'order name', slugFrom: 'name' },
  timeline: { model: TimelineEvent, label: 'timeline event', search: ['title', 'description'], sort: 'order', slugFrom: 'title' },
  'quiz-questions': { model: QuizQuestion, label: 'quiz question', search: ['question'], sort: '-createdAt', adminSelect: '+correctIndex', noSlug: true },
  sources: { model: KnowledgeSource, label: 'source', search: ['title', 'authors'], sort: 'title', noSlug: true },
  insights: { model: DailyInsight, label: 'daily insight', search: ['title'], sort: 'title', noSlug: true },
};

module.exports = resources;
