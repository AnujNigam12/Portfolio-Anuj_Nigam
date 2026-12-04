import React, { useMemo, useState } from 'react';
import { useApi } from '../../services/dataCache';
import LoadingSpinner, { SkeletonGrid } from '../../components/LoadingSpinner';
import { GraduationCap, Award, Calendar, Clock, ExternalLink, BadgeCheck } from 'lucide-react';

const isOngoing = (edu) => !edu.endYear || /present|pursuing|ongoing/i.test(edu.endYear);

const initials = (text = '') =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase() || 'C';

// Grade shown as a ring: a CGPA is out of 10, a percentage out of 100
const GradeRing = ({ value, type }) => {
  const number = parseFloat(value);
  if (Number.isNaN(number)) return null;

  const isPercentage = type === 'Percentage';
  const max = isPercentage ? 100 : 10;
  const ratio = Math.min(Math.max(number / max, 0), 1);
  const radius = 28;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      className="relative w-24 h-24 flex-shrink-0 self-start"
      role="img"
      aria-label={isPercentage ? `Percentage ${number}%` : `CGPA ${number} out of 10`}
    >
      <svg viewBox="0 0 72 72" className="w-full h-full -rotate-90" aria-hidden="true">
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          strokeWidth="6"
          className="stroke-gray-200 dark:stroke-gray-800"
        />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${circumference * ratio} ${circumference}`}
          className="stroke-emerald-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
        <span
          className={`${isPercentage ? 'text-base' : 'text-xl'} font-extrabold text-gray-900 dark:text-white`}
        >
          {isPercentage ? `${number}%` : number}
        </span>
        <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400">
          {isPercentage ? 'Score' : 'CGPA'}
        </span>
      </div>
    </div>
  );
};

const SectionHeading = ({ icon: Icon, title, count, id }) => (
  <div className="flex items-center gap-3">
    <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
      <Icon className="w-5 h-5" />
    </div>
    <h2 id={id} className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
      {title}
    </h2>
    <span className="px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-300">
      {count}
    </span>
  </div>
);

const EmptyState = ({ children }) => (
  <div className="glass-card rounded-3xl p-8 text-center text-sm text-gray-500 dark:text-gray-400">
    {children}
  </div>
);

const EducationCard = ({ edu }) => {
  const ongoing = isOngoing(edu);

  return (
    <li className="relative pl-6 sm:pl-10">
      {/* Timeline dot */}
      <span
        aria-hidden="true"
        className={`absolute -left-[7px] top-9 w-3 h-3 rounded-full ring-4 ring-gray-50 dark:ring-[#0b0f19] ${
          ongoing ? 'bg-emerald-500' : 'bg-blue-500'
        }`}
      ></span>

      <article className="glass-card rounded-3xl p-5 sm:p-8 hover:border-blue-500/40">
        <div className="flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-5">
          <div className="min-w-0 space-y-3">
            <div className="space-y-1">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white break-words">
                {edu.institution}
              </h3>
              <p className="text-sm sm:text-base font-semibold text-blue-600 dark:text-blue-400">
                {edu.degree}
                {edu.field ? ` in ${edu.field}` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                {edu.startYear} – {edu.endYear || 'Present'}
              </span>
              {ongoing && (
                <span className="px-3 py-1.5 rounded-full bg-emerald-500/10 text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  In progress
                </span>
              )}
            </div>
          </div>

          <GradeRing value={edu.cgpa} type={edu.gradeType} />
        </div>

        {edu.description && (
          <p className="mt-5 pt-5 border-t border-gray-200 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {edu.description}
          </p>
        )}
      </article>
    </li>
  );
};

const CertificateCard = ({ cert }) => (
  <article className="glass-card rounded-3xl overflow-hidden flex flex-col hover:border-blue-500/40">
    <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600">
      {cert.imageUrl ? (
        <img
          src={cert.imageUrl}
          alt={`${cert.name} certificate`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <>
          <Award className="absolute -right-5 -bottom-5 w-32 h-32 text-white/10" aria-hidden="true" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl font-black tracking-tight text-white/90">{initials(cert.issuer)}</span>
          </div>
        </>
      )}
    </div>

    <div className="p-5 flex-1 flex flex-col gap-3">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{cert.issuer}</p>
        <h3 className="text-base sm:text-lg font-bold leading-snug text-gray-900 dark:text-white break-words">
          {cert.name}
        </h3>
      </div>

      {(cert.issueDate || cert.duration) && (
        <div className="flex flex-wrap gap-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
          {cert.issueDate && (
            <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-blue-500" />
              {cert.issueDate}
            </span>
          )}
          {cert.duration && (
            <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-indigo-500" />
              {cert.duration}
            </span>
          )}
        </div>
      )}

      {cert.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-3">{cert.description}</p>
      )}

      {cert.credentialId && (
        <p className="text-[11px] font-mono text-gray-500 dark:text-gray-500 break-all">ID: {cert.credentialId}</p>
      )}

      {cert.credentialUrl && (
        <a
          href={cert.credentialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto pt-3 border-t border-gray-200 dark:border-gray-800 min-h-[44px] flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
        >
          <BadgeCheck className="w-4 h-4" />
          <span>View credential</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  </article>
);

const EducationPage = () => {
  const { data: education, loading: educationLoading } = useApi('/education', []);
  const { data: certifications, loading: certificationsLoading } = useApi('/certifications', []);
  const [issuer, setIssuer] = useState('All');

  const issuers = useMemo(
    () => ['All', ...new Set(certifications.map((cert) => cert.issuer).filter(Boolean))],
    [certifications]
  );

  // Fall back to "All" if the selected issuer disappears after a refresh
  const activeIssuer = issuers.includes(issuer) ? issuer : 'All';
  const visibleCertifications =
    activeIssuer === 'All' ? certifications : certifications.filter((cert) => cert.issuer === activeIssuer);

  const jumpLinkClass =
    'px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 hover:text-blue-600 dark:hover:text-blue-400 transition flex items-center gap-2';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white">
          Education & <span className="gradient-text">Qualifications</span>
        </h1>
        <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400">
          Degrees and grades, plus the certifications that back up the skills.
        </p>

        <nav aria-label="Page sections" className="flex justify-center pt-2">
          <div className="inline-flex p-1.5 rounded-2xl bg-gray-100/70 dark:bg-gray-900/70 border border-gray-200/60 dark:border-gray-800/60">
            <a href="#academics" className={jumpLinkClass}>
              <GraduationCap className="w-4 h-4" />
              <span>Academics</span>
            </a>
            <a href="#certifications" className={jumpLinkClass}>
              <Award className="w-4 h-4" />
              <span>Certifications</span>
            </a>
          </div>
        </nav>
      </div>

      {/* Academics */}
      <section id="academics" aria-labelledby="academics-title" className="scroll-mt-28 space-y-6">
        <SectionHeading icon={GraduationCap} title="Academics" count={education.length} id="academics-title" />

        {educationLoading ? (
          <LoadingSpinner size="lg" hint />
        ) : education.length === 0 ? (
          <EmptyState>No education details have been added yet.</EmptyState>
        ) : (
          <ol className="relative ml-3 sm:ml-4 space-y-6 sm:space-y-8 border-l-2 border-gray-200 dark:border-gray-800">
            {education.map((edu) => (
              <EducationCard key={edu._id || edu.institution} edu={edu} />
            ))}
          </ol>
        )}
      </section>

      {/* Certifications */}
      <section id="certifications" aria-labelledby="certifications-title" className="scroll-mt-28 space-y-6">
        <SectionHeading
          icon={Award}
          title="Certifications"
          count={certifications.length}
          id="certifications-title"
        />

        {certificationsLoading ? (
          <SkeletonGrid count={3} height="h-72" />
        ) : certifications.length === 0 ? (
          <EmptyState>No certifications have been added yet.</EmptyState>
        ) : (
          <>
            {issuers.length > 2 && (
              <div
                role="group"
                aria-label="Filter certifications by issuer"
                className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible"
              >
                {issuers.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setIssuer(name)}
                    aria-pressed={activeIssuer === name}
                    className={`flex-shrink-0 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                      activeIssuer === name
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {visibleCertifications.map((cert) => (
                <CertificateCard key={cert._id || cert.name} cert={cert} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default EducationPage;
