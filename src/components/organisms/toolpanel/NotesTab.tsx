import React, { useState } from 'react';
import { MindNode } from '../../../types/mindmap';
import { MarkdownView } from '../../../utils/markdownRenderer';
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  CheckSquare,
  Code,
  Quote,
  Heading1,
  Heading2,
  Columns,
  Eye,
  Edit3,
  LayoutList,
  MessageSquareOff,
} from 'lucide-react';

interface NotesTabProps {
  selectedNode: MindNode;
  onUpdateNode: (nodeId: string, updates: Partial<MindNode>) => void;
}

export const NotesTab: React.FC<NotesTabProps> = ({ selectedNode, onUpdateNode }) => {
  const [viewMode, setViewMode] = useState<'preview' | 'edit' | 'split'>('preview');

  const handleInsertMarkdown = (prefix: string, suffix: string = '', defaultPlaceholder: string = '') => {
    const currentNote = selectedNode.note || '';
    const textarea = document.getElementById('node-note-textarea') as HTMLTextAreaElement | null;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = currentNote.substring(start, end) || defaultPlaceholder;
      const replacement = prefix + selectedText + suffix;
      const newText = currentNote.substring(0, start) + replacement + currentNote.substring(end);
      onUpdateNode(selectedNode.id, { note: newText });
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
      }, 0);
    } else {
      onUpdateNode(selectedNode.id, {
        note: (currentNote ? currentNote + '\n' : '') + prefix + defaultPlaceholder + suffix,
      });
    }
  };

  return (
    <div className="space-y-3">
      {/* Selector de modo de vista y Toggle Mostrar debajo del cuerpo */}
      <div className="flex items-center justify-between pb-1 border-b border-[var(--sp-border)] gap-2 flex-wrap">
        <span className="text-[10.5px] font-bold text-[var(--sp-muted)] uppercase tracking-wider">
          Nota Markdown
        </span>
        <div className="flex items-center gap-1.5">
          {/* Botón: Mostrar debajo del cuerpo / Desactivar Tooltip */}
          <button
            type="button"
            onClick={() =>
              onUpdateNode(selectedNode.id, {
                showNoteInline: !selectedNode.showNoteInline,
              })
            }
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-semibold transition-all cursor-pointer border shadow-2xs ${
              selectedNode.showNoteInline
                ? 'bg-amber-500 text-white border-amber-600 shadow-amber-500/20'
                : 'bg-[var(--sp-bg2)] text-[var(--sp-text)] border-[var(--sp-border)] hover:bg-[var(--sp-hover)]'
            }`}
            title={
              selectedNode.showNoteInline
                ? 'Nota visible debajo del cuerpo en el lienzo (Tooltips desactivados)'
                : 'Mostrar nota debajo del cuerpo del nodo (Desactiva tooltips)'
            }
          >
            <LayoutList className="w-3.5 h-3.5" />
            <span>{selectedNode.showNoteInline ? 'Debajo del Cuerpo ✓' : 'Mostrar en Nodo'}</span>
          </button>

          <div className="flex rounded-lg border border-[var(--sp-border)] bg-[var(--sp-bg2)] p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode('edit')}
              className={`p-1.5 rounded-md transition-all cursor-pointer ${
                viewMode === 'edit' ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-semibold' : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
              }`}
              title="Solo editor"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`p-1.5 rounded-md transition-all cursor-pointer ${
                viewMode === 'split' ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-semibold' : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
              }`}
              title="Vista dividida"
            >
              <Columns className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`p-1.5 rounded-md transition-all cursor-pointer ${
                viewMode === 'preview' ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-semibold' : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
              }`}
              title="Solo vista previa"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Toolbar de formato Markdown */}
      {(viewMode === 'edit' || viewMode === 'split') && (
        <div className="flex items-center gap-1 flex-wrap bg-[var(--sp-bg2)] p-1.5 rounded-xl border border-[var(--sp-border)] shadow-2xs">
          <button
            type="button"
            onClick={() => handleInsertMarkdown('**', '**', 'negrita')}
            className="p-1 hover:bg-[var(--sp-hover)] rounded text-[var(--sp-text)] cursor-pointer"
            title="Negrita"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleInsertMarkdown('*', '*', 'cursiva')}
            className="p-1 hover:bg-[var(--sp-hover)] rounded text-[var(--sp-text)] cursor-pointer"
            title="Cursiva"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => handleInsertMarkdown('# ', '', 'Encabezado 1')}
            className="p-1 hover:bg-[var(--sp-hover)] rounded text-[var(--sp-text)] cursor-pointer"
            title="H1"
          >
            <Heading1 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleInsertMarkdown('## ', '', 'Encabezado 2')}
            className="p-1 hover:bg-[var(--sp-hover)] rounded text-[var(--sp-text)] cursor-pointer"
            title="H2"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => handleInsertMarkdown('- ', '', 'Elemento')}
            className="p-1 hover:bg-[var(--sp-hover)] rounded text-[var(--sp-text)] cursor-pointer"
            title="Lista con viñetas"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleInsertMarkdown('1. ', '', 'Elemento')}
            className="p-1 hover:bg-[var(--sp-hover)] rounded text-[var(--sp-text)] cursor-pointer"
            title="Lista numerada"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleInsertMarkdown('- [ ] ', '', 'Tarea')}
            className="p-1 hover:bg-[var(--sp-hover)] rounded text-[var(--sp-text)] cursor-pointer"
            title="Casilla de verificación"
          >
            <CheckSquare className="w-3.5 h-3.5" />
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => handleInsertMarkdown('`', '`', 'código')}
            className="p-1 hover:bg-[var(--sp-hover)] rounded text-[var(--sp-text)] cursor-pointer"
            title="Código en línea"
          >
            <Code className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleInsertMarkdown('> ', '', 'Cita')}
            className="p-1 hover:bg-[var(--sp-hover)] rounded text-[var(--sp-text)] cursor-pointer"
            title="Cita"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Editor & Preview */}
      <div className="space-y-3">
        {(viewMode === 'edit' || viewMode === 'split') && (
          <textarea
            id="node-note-textarea"
            value={selectedNode.note || ''}
            onChange={(e) => onUpdateNode(selectedNode.id, { note: e.target.value })}
            rows={viewMode === 'split' ? 6 : 12}
            className="w-full bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-xl p-3 text-xs text-[var(--sp-text)] placeholder:text-[var(--sp-muted)] outline-none focus:border-blue-500 font-mono resize-y shadow-2xs leading-relaxed"
            placeholder="Escribe notas en formato Markdown aquí..."
          />
        )}

        {(viewMode === 'preview' || viewMode === 'split') && (
          <div className="bg-[var(--sp-input)] border border-[var(--sp-border)] rounded-xl p-3 shadow-2xs min-h-[120px] max-h-[350px] overflow-y-auto text-[var(--sp-text)]">
            {selectedNode.note ? (
              <MarkdownView content={selectedNode.note} />
            ) : (
              <p className="text-[var(--sp-muted)] italic text-center py-6 text-xs">
                Sin notas aún. Cambia al modo editor para escribir.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
