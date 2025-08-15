// Query key factories for better organization and cache management

export const todoQueries = {
  all: ['todos'] as const,
  lists: () => [...todoQueries.all, 'list'] as const,
  list: (filters?: string) => [...todoQueries.lists(), { filters }] as const,
  details: () => [...todoQueries.all, 'detail'] as const,
  detail: (id: string) => [...todoQueries.details(), id] as const,
};

export const userQueries = {
  all: ['users'] as const,
  lists: () => [...userQueries.all, 'list'] as const,
  list: (filters?: string) => [...userQueries.lists(), { filters }] as const,
  details: () => [...userQueries.all, 'detail'] as const,
  detail: (id: string) => [...userQueries.details(), id] as const,
  current: () => [...userQueries.all, 'current'] as const,
};

export const dashboardQueries = {
  all: ['dashboard'] as const,
  stats: () => [...dashboardQueries.all, 'stats'] as const,
  metrics: (metric: string) => [...dashboardQueries.all, 'metrics', metric] as const,
};