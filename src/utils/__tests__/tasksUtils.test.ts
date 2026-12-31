import { describe, it, expect } from 'vitest';
import { getNodeDueStatus, collectMapTasks, formatDueDateShort } from '../tasksUtils';
import type { MindMap } from '../../types/mindmap';

describe('tasksUtils (v3.4 #14)', () => {
  const today = '2026-12-30';

  it('clasifica correctamente vencida, hoy, próxima y completada', () => {
    expect(getNodeDueStatus({ id: '1', text: 'A', parentId: null, children: [], dueDate: '2026-12-29' }, today)).toBe('overdue');
    expect(getNodeDueStatus({ id: '2', text: 'B', parentId: null, children: [], dueDate: '2026-12-30' }, today)).toBe('today');
    expect(getNodeDueStatus({ id: '3', text: 'C', parentId: null, children: [], dueDate: '2027-01-05' }, today)).toBe('upcoming');
    expect(getNodeDueStatus({ id: '4', text: 'D', parentId: null, children: [], dueDate: '2026-12-29', taskCompleted: true }, today)).toBe('done');
    expect(getNodeDueStatus({ id: '5', text: 'E', parentId: null, children: [], dueDate: '2026-12-29', progress: 100 }, today)).toBe('done');
  });

  it('formatea fechas cortas en español', () => {
    expect(formatDueDateShort('2026-12-30', today)).toBe('Hoy');
    expect(formatDueDateShort('2027-01-15', today)).toBe('15 ene');
  });

  it('recopila, ordena por urgencia y calcula porcentaje global', () => {
    const map: MindMap = {
      id: 'map-tasks',
      title: 'Tareas',
      rootId: 'root',
      layout: 'standard',
      themeId: 'default',
      connectors: [],
      createdAt: 1000,
      updatedAt: 1000,
      nodes: {
        root: { id: 'root', text: 'Raíz', parentId: null, children: ['t1', 't2', 't3', 't4'] },
        t1: { id: 't1', text: 'Futuro', parentId: 'root', children: [], dueDate: '2027-01-10' },
        t2: { id: 't2', text: 'Hecha', parentId: 'root', children: [], dueDate: '2026-12-20', taskCompleted: true },
        t3: { id: 't3', text: 'Vencida', parentId: 'root', children: [], dueDate: '2026-12-25' },
        t4: { id: 't4', text: 'Hoy', parentId: 'root', children: [], dueDate: '2026-12-30' },
      },
    };

    const summary = collectMapTasks(map, today);
    expect(summary.stats).toEqual({
      total: 4,
      completed: 1,
      overdue: 1,
      today: 1,
      upcoming: 1,
      completionPct: 25,
    });
    expect(summary.tasks.map((t) => t.node.id)).toEqual(['t3', 't4', 't1', 't2']);
  });
});
