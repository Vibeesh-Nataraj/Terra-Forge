import React, { useMemo } from 'react';

export default function HighlightedJson({ data }) {
  const jsonString = useMemo(() => JSON.stringify(data, null, 2), [data]);
  
  const lines = useMemo(() => {
    const rawLines = jsonString.split('\n');
    const tokenRegex = /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g;
    
    return rawLines.map((line) => {
      let match;
      let lastIdx = 0;
      const parts = [];
      const matches = [...line.matchAll(tokenRegex)];
      
      if (matches.length === 0) {
        return { isPlain: true, content: line };
      }
      
      matches.forEach((m, idx) => {
        const start = m.index;
        const token = m[0];
        
        if (start > lastIdx) {
          parts.push({ type: 'text', value: line.substring(lastIdx, start) });
        }
        
        let type = 'value-string';
        if (/^"/.test(token)) {
          if (/:$/.test(token)) {
            type = 'key';
          } else {
            type = 'value-string';
          }
        } else if (/true|false/.test(token)) {
          type = 'value-boolean';
        } else if (/null/.test(token)) {
          type = 'value-null';
        } else {
          type = 'value-number';
        }
        
        parts.push({ type, value: token });
        lastIdx = start + token.length;
      });
      
      if (lastIdx < line.length) {
        parts.push({ type: 'text', value: line.substring(lastIdx) });
      }
      
      return { isPlain: false, parts };
    });
  }, [jsonString]);

  return (
    <pre className="text-[11px] md:text-[12px] font-mono overflow-x-auto text-zinc-300 p-4 leading-relaxed font-medium">
      <div className="table w-full">
        {lines.map((line, lineIndex) => (
          <div key={lineIndex} className="table-row hover:bg-zinc-800/30 transition-colors">
            <span className="table-cell text-zinc-600 text-right pr-4 select-none w-8 text-xs font-mono border-r border-zinc-800/60">
              {lineIndex + 1}
            </span>
            <span className="table-cell pl-4 whitespace-pre text-left">
              {line.isPlain ? (
                <span>{line.content}</span>
              ) : (
                line.parts.map((p, idx) => {
                  let className = "text-zinc-300";
                  if (p.type === 'key') {
                    className = "text-indigo-400 font-semibold";
                  } else if (p.type === 'value-string') {
                    className = "text-emerald-400";
                  } else if (p.type === 'value-boolean') {
                    className = "text-purple-400 font-semibold";
                  } else if (p.type === 'value-null') {
                    className = "text-zinc-500 font-semibold";
                  } else if (p.type === 'value-number') {
                    className = "text-cyan-400";
                  }
                  return (
                    <span key={idx} className={className}>
                      {p.value}
                    </span>
                  );
                })
              )}
            </span>
          </div>
        ))}
      </div>
    </pre>
  );
}
