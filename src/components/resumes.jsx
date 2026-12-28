import React from 'react';

// One résumé, served from public/resume/. The ones for other kinds of role are
// sent with the application, not listed here.
export const RESUMES = [
  { label: 'RÉSUMÉ (PDF)', file: 'Dibya_Debashish_Bhoi_AI_Engineer.pdf' },
];

export default function Resumes() {
  return (
    <div className="resumes">
      <div className="label" style={{ color: 'var(--red)' }}>VIEW ↗ OR DOWNLOAD ↓</div>
      <div className="resumes-row">
        {RESUMES.map((r) => (
          <div key={r.file} className="resume-chip">
            <a href={`/resume/${r.file}`} target="_blank" rel="noopener noreferrer" aria-label="View résumé (PDF)">{r.label} ↗</a>
            <a href={`/resume/${r.file}`} download aria-label="Download résumé (PDF)">↓</a>
          </div>
        ))}
      </div>
    </div>
  );
}
