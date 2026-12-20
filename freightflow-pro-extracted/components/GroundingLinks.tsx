
import React from 'react';

interface GroundingLink {
  uri: string;
  title: string;
}

interface Props {
  chunks: any[];
}

const GroundingLinks: React.FC<Props> = ({ chunks }) => {
  if (!chunks || chunks.length === 0) return null;

  const links: GroundingLink[] = [];

  chunks.forEach((chunk) => {
    if (chunk.web) {
      links.push({ uri: chunk.web.uri, title: chunk.web.title });
    }
    if (chunk.maps) {
      links.push({ uri: chunk.maps.uri, title: chunk.maps.title });
    }
  });

  if (links.length === 0) return null;

  return (
    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Sources & References</p>
      <div className="flex flex-wrap gap-2">
        {links.map((link, idx) => (
          <a
            key={idx}
            href={link.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-[11px] font-bold text-primary hover:bg-primary/10 transition-colors truncate max-w-[200px]"
          >
            <span className="material-symbols-outlined text-[14px]">link</span>
            {link.title || 'Source'}
          </a>
        ))}
      </div>
    </div>
  );
};

export default GroundingLinks;
