import type { MindMap, MindNode } from '../types/mindmap';

export type NodeDueStatus = 'none' | 'done' | 'overdue' | 'today' | 'upcoming';

export interface TaskItem {
  node: MindNode;
  status: NodeDueStatus;
  dueDate?: string;
}

export interface MapTasksSummary {
  tasks: TaskItem[];
  stats: {
    total: number;
    completed: number;
    overdue: number;
    today: number;
    upcoming: number;
    completionPct: number;
  };
}

export const getTodayIso = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const getNodeDueStatus = (node: MindNode, todayIso = getTodayIso()): NodeDueStatus => {
  const hasTaskData = Boolean(node.dueDate || node.taskCompleted !== undefined || node.progress !== undefined);
  if (!hasTaskData) return 'none';
  if (node.taskCompleted || node.progress === 100) return 'done';
  if (!node.dueDate) return 'none';
  if (node.dueDate < todayIso) return 'overdue';
  if (node.dueDate === todayIso) return 'today';
  return 'upcoming';
};

const SHORT_MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export const formatDueDateShort = (iso?: string, todayIso = getTodayIso()): string => {
  if (!iso) return '';
  if (iso === todayIso) return 'Hoy';
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return iso;
  const monthIdx = Math.max(0, Math.min(11, parseInt(match[2], 10) - 1));
  const day = parseInt(match[3], 10);
  return `${day} ${SHORT_MONTHS[monthIdx]}`;
};

const STATUS_ORDER: Record<NodeDueStatus, number> = {
  overdue: 0,
  today: 1,
  upcoming: 2,
  done: 3,
  none: 4,
};

export const collectMapTasks = (mindMap: MindMap, todayIso = getTodayIso()): MapTasksSummary => {
  const tasks: TaskItem[] = [];
  let completed = 0;
  let overdue = 0;
  let today = 0;
  let upcoming = 0;

  (Object.values(mindMap.nodes || {}) as MindNode[]).forEach((node) => {
    const isTask = Boolean(node.dueDate || node.taskCompleted !== undefined || node.progress !== undefined);
    if (!isTask) return;

    const status = getNodeDueStatus(node, todayIso);
    const effectiveStatus: NodeDueStatus =
      node.taskCompleted || node.progress === 100 ? 'done' : status === 'none' ? 'upcoming' : status;

    if (effectiveStatus === 'done') completed++;
    else if (status === 'overdue') overdue++;
    else if (status === 'today') today++;
    else upcoming++;

    tasks.push({
      node,
      status: node.dueDate ? status : effectiveStatus,
      dueDate: node.dueDate,
    });
  });

  tasks.sort((a, b) => {
    const orderDiff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (orderDiff !== 0) return orderDiff;
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return (a.node.text || '').localeCompare(b.node.text || '', 'es');
  });

  const total = tasks.length;
  const completionPct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    tasks,
    stats: {
      total,
      completed,
      overdue,
      today,
      upcoming,
      completionPct,
    },
  };
};
