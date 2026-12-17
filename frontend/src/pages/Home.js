import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import { GiChakram, GiSpiralShell, GiBlackHoleBolas } from 'react-icons/gi';
import useFetch from '../hooks/useFetch';
import AsyncState from '../components/Common/AsyncState';
import Badge from '../components/Content/Badge';

const CATEGORIES = [
  { title: 'Spiritual Knowledge', text: 'Vedas, Upanishads, the Gītā, and concepts such as Ātman, Brahman, Karma and Dharma, with differing schools of interpretation.', icon: GiSpiralShell, to: '/spiritual', color: 'from-purple-500 to-pink-500' },
  { title: 'Cosmic Science', text: 'Black holes, space-time, dark energy and more, each labelled as established, theoretical or speculative.', icon: GiBlackHoleBolas, to: '/cosmic', color: 'from-blue-500 to-indigo-500' },
  { title: 'Human Understanding', text: 'Meditation techniques, a private reflection journal and the chakra map of the subtle body as a symbolic tradition.', icon: GiChakram, to: '/meditation', color: 'from-amber-500 to-orange-500' },
];
const JOURNEY = [['1', 'Explore', 'Read about a spiritual concept or a cosmic phenomenon.', '/spiritual'], ['2', 'Compare', 'See where analogies work, and where they stop.', '/comparison'], ['3', 'Practise', 'Meditate and write private reflections.', '/meditation'], ['4', 'Test', 'Check your understanding with a quiz.', '/quiz']];

export default function Home() {
  const insight = useFetch('/insights/today');
  const cosmic = useFetch('/cosmic', { limit: 3 });
  const spiritual = useFetch('/spiritual', { limit: 3 });
  const comp = useFetch('/comparisons', { limit: 1 });
  const c = comp.data?.[0];

  return (
    <div>
      <section className="relative min-h-[80vh] flex items-center justify-center px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/20 to-black/40" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10 text-center max-w-4xl">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 cosmic-text">BrahmaVerse</h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-4">Explore Hindu philosophy and cosmic science, side by side.</p>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto">An educational platform where each subject is studied on its own terms, and where symbolic parallels are explained along with their limits. Spiritual beliefs are not presented as scientifically proven.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/spiritual" className="btn btn-primary px-6 py-3 gap-2">Start exploring <FaArrowRight /></Link>
            <Link to="/comparison" className="btn btn-ghost px-6 py-3">Try the comparison engine</Link>
          </div>
        </motion.div>
      </section>

      <section className="page" aria-labelledby="cats"><h2 id="cats" className="sr-only">Explore by category</h2>
        <div className="grid md:grid-cols-3 gap-5">{CATEGORIES.map((k) => (
          <Link key={k.title} to={k.to} className="panel p-6 hover:border-purple-400/60 transition block">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${k.color} flex items-center justify-center mb-3`}><k.icon className="text-2xl text-white" /></div>
            <h3 className="text-xl font-semibold text-white">{k.title}</h3><p className="text-gray-300 text-sm mt-2">{k.text}</p>
          </Link>))}</div>
      </section>

      <section className="page" aria-labelledby="daily"><h2 id="daily" className="text-2xl font-bold text-white mb-4">Daily knowledge insight</h2>
        <AsyncState loading={insight.loading} error={insight.error} empty={!insight.loading && !insight.data} emptyText="No insights available yet." onRetry={insight.reload}>
          {insight.data && <div className="panel p-6"><h3 className="text-lg text-purple-300 font-semibold">{insight.data.title}</h3>
            <div className="grid md:grid-cols-2 gap-4 mt-3"><div><h4 className="text-sky-300 text-sm font-semibold">Cosmic science</h4><p className="text-gray-200">{insight.data.cosmicInsight}</p></div><div><h4 className="text-amber-300 text-sm font-semibold">Spiritual tradition</h4><p className="text-gray-200">{insight.data.spiritualInsight}</p></div></div>
            {insight.data.reflectionPrompt && <p className="mt-3 text-sm text-gray-400 italic">Reflect: {insight.data.reflectionPrompt}</p>}</div>}
        </AsyncState></section>

      <section className="page grid md:grid-cols-2 gap-8" aria-label="Featured topics">
        <div><h2 className="text-2xl font-bold text-white mb-4">Featured spiritual concepts</h2>
          <AsyncState loading={spiritual.loading} error={spiritual.error} empty={!spiritual.loading && !spiritual.data?.length} onRetry={spiritual.reload}>
            <ul className="space-y-3">{spiritual.data?.map((s) => <li key={s._id}><Link to={`/spiritual/${s.slug}`} className="panel p-4 block hover:border-purple-400/60"><span className="text-white font-medium">{s.name}</span> <span className="text-purple-300 text-sm">{s.sanskritName}</span><p className="text-sm text-gray-300 mt-1 line-clamp-2">{s.simpleExplanation}</p></Link></li>)}</ul></AsyncState></div>
        <div><h2 className="text-2xl font-bold text-white mb-4">Featured cosmic phenomena</h2>
          <AsyncState loading={cosmic.loading} error={cosmic.error} empty={!cosmic.loading && !cosmic.data?.length} onRetry={cosmic.reload}>
            <ul className="space-y-3">{cosmic.data?.map((p) => <li key={p._id}><Link to={`/cosmic/${p.slug}`} className="panel p-4 block hover:border-purple-400/60"><span className="text-white font-medium">{p.name}</span> <Badge kind={p.epistemicStatus} /><p className="text-sm text-gray-300 mt-1 line-clamp-2">{p.overview}</p></Link></li>)}</ul></AsyncState></div>
      </section>

      <section className="page" aria-labelledby="cmp"><h2 id="cmp" className="text-2xl font-bold text-white mb-4">Comparison preview</h2>
        <AsyncState loading={comp.loading} error={comp.error} empty={!comp.loading && !c} onRetry={comp.reload}>
          {c && <div className="panel p-6"><h3 className="text-lg font-semibold text-white">{c.title}</h3><p className="text-gray-300 mt-2"><strong className="text-rose-300">Limits: </strong>{c.validityLimits}</p><Link to="/comparison" className="btn btn-primary mt-4">Open the comparison engine</Link></div>}
        </AsyncState></section>

      <section className="page" aria-labelledby="journey"><h2 id="journey" className="text-2xl font-bold text-white mb-4">Your learning journey</h2>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{JOURNEY.map(([n, t, d, to]) => <li key={n}><Link to={to} className="panel p-5 block hover:border-purple-400/60 h-full"><span className="text-purple-300 font-bold">{n}</span><h3 className="text-white font-semibold">{t}</h3><p className="text-sm text-gray-300 mt-1">{d}</p></Link></li>)}</ol></section>
    </div>
  );
}
