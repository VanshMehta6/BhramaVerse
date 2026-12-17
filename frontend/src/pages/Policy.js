import React from 'react';
import { Link } from 'react-router-dom';
import useSeo from '../hooks/useSeo';

const Page = ({ title, description, children }) => {
  useSeo({ title, description });
  return <div className="page max-w-3xl"><h1 className="page-title">{title}</h1><div className="space-y-4 text-gray-200 leading-relaxed [&_h2]:text-white [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-6 [&_a]:text-purple-300 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5">{children}</div></div>;
};

export const About = () => (
  <Page title="About BrahmaVerse" description="What BrahmaVerse is, how its content is written and how to read its comparisons.">
    <p>BrahmaVerse is an educational website that places Hindu philosophy and modern cosmology side by side, so that each can be understood on its own terms and compared with care.</p>
    <h2>How to read this site</h2>
    <ul><li><strong>Science entries</strong> are labelled <em>established</em>, <em>theoretical</em> or <em>speculative</em>.</li><li><strong>Philosophy entries</strong> show different schools (for example Advaita and Viśiṣṭādvaita) rather than a single view.</li><li><strong>Comparisons</strong> are analogies. They never claim that science proves a spiritual idea or that the two are physically equivalent, and each one states where the analogy stops.</li><li><strong>Chakras</strong> are presented as a traditional symbolic map, not as anatomy.</li></ul>
    <h2>Sources and corrections</h2>
    <p>Entries list their sources. A source marked “needs review” has not yet been independently checked against the original. If you find an error, please use the <Link to="/feedback">feedback form</Link> and choose “Content correction”.</p>
    <h2>What this site is not</h2>
    <p>It is not medical, psychological or religious advice. Meditation and reflection tools are contemplative aids, not treatment.</p>
  </Page>
);

export const Privacy = () => (
  <Page title="Privacy Policy (draft)" description="What data BrahmaVerse collects, why, and how you can delete it.">
    <p className="text-amber-300 text-sm">Draft written from the features as currently implemented. It has not been reviewed by a lawyer and does not claim compliance with any specific regulation. Replace the bracketed contact details before publishing.</p>
    <h2>Data we collect</h2>
    <ul><li><strong>Account:</strong> name, email, a bcrypt hash of your password, email-verification status, optional bio, interests and preferences, account creation and last-login time.</li><li><strong>Security tokens:</strong> hashed, single-use email-verification and password-reset tokens with expiry timestamps. Raw tokens are sent by email and are not stored in the database.</li><li><strong>Your activity:</strong> favorites, topics you viewed (with a view count and last-viewed time), quiz attempts and scores, meditation sessions (duration, technique), and reflections you write.</li><li><strong>Feedback:</strong> the message, type and optional rating you submit, plus name and email if you provide them or are logged in.</li><li><strong>Technical:</strong> server logs record request method, path, status code and timing. They do not record passwords, cookies, tokens, request bodies or query strings.</li></ul>
    <h2>Why</h2>
    <p>To run your account, save your progress, show your dashboard, suggest topics (using only your chosen interests, favorites and viewed topics; you can turn this off on the Account page) and respond to feedback.</p>
    <h2>Privacy of reflections</h2>
    <p>Your reflections are only returned to you. Administrators can see counts of reflections but there is no admin screen that displays their text.</p>
    <h2>Account emails</h2><p>We send account verification and password-reset emails through our configured transactional email provider. Verification links expire after 24 hours; password-reset links expire after one hour. Password-reset requests return the same public response whether or not an account exists for the submitted address.</p>
    <h2>Cookies</h2>
    <p>One HttpOnly cookie (<code>token</code>) keeps you signed in. We do not use advertising or analytics cookies.</p>
    <h2>Deletion and retention</h2>
    <p>You can delete your account on the Account page. This permanently removes your account, reflections, meditation sessions, quiz attempts, favorites and learning history. Feedback you submitted is kept without your name or email. Administrator audit records are retained. You can also clear your learning history without deleting the account. Database backups kept by the hosting provider may retain data for their backup period [state period].</p>
    <h2>Sharing</h2>
    <p>We do not sell personal data. Data is stored with our hosting and database providers [list providers].</p>
    <h2>Contact</h2>
    <p>📩 <a href="mailto:brahmaverse@gmail.com">brahmaverse@gmail.com</a></p>
  </Page>
);

export const Terms = () => (
  <Page title="Terms of Service (draft)" description="Terms for using BrahmaVerse.">
    <p className="text-amber-300 text-sm">Draft based on the implemented functionality; not legal advice. Have it reviewed before public launch.</p>
    <h2>Use of the site</h2><p>BrahmaVerse is provided for general education. Content may contain errors; please verify important information against the cited sources.</p>
    <h2>Accounts</h2><p>You must provide an email address you control and verify it before login. Password reset links are single-use and expire after one hour. You are responsible for keeping your password secure and for the content you write. Do not attempt to access other users’ data or disrupt the service. Accounts that do so may be disabled.</p>
    <h2>No professional advice</h2><p>Nothing on the site is medical, psychological, legal or religious advice. Meditation instructions are traditional contemplative practices; stop if you feel unwell and consult a qualified professional.</p>
    <h2>Content and attribution</h2><p>Site text is original summary writing with cited sources; third-party works remain the property of their authors. Scripture is referenced by location and paraphrase, not reproduced.</p>
    <h2>Availability and changes</h2><p>The service is provided as is, without guarantee of availability. We may change these terms; continued use means acceptance.</p>
    <h2>Contact</h2><p>📩 <a href="mailto:brahmaverse@gmail.com">brahmaverse@gmail.com</a></p>
  </Page>
);
