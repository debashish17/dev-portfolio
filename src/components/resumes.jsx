import React from 'react';

// One résumé per kind of role, all served from public/resume/. The general
// one leads; the other two are the same person with a different emphasis.
export const RESUMES = [
  { label: 'SOFTWARE ENGINEER', file: 'Dibya_Debashish_Bhoi_Software_Engineer.pdf' },
  { label: 'AI ENGINEER', file: 'Dibya_Debashish_Bhoi_AI_Engineer.pdf' },
  { label: 'FULL-STACK', file: 'Dibya_Debashish_Bhoi_Full_Stack.pdf' },
];

export default function Resumes() {
  return (
    <div className="resumes">
      <div className="label" style={{ color: 'var(--red)' }}>RÉSUMÉ · VIEW ↗ OR DOWNLOAD ↓</div>
      <div className="resumes-row">
        {RESUMES.map((r) => (
          <div key={r.file} className="resume-chip">
            <a href={`/resume/${r.file}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${r.label} résumé (PDF)`}>{r.label} ↗</a>
            <a href={`/resume/${r.file}`} download aria-label={`Download ${r.label} résumé (PDF)`}>↓</a>
          </div>
        ))}
      </div>
    </div>
  );
}
