export interface ApiTask {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
}

export interface ApiTodosResponse {
  todos: ApiTask[];
  total: number;
  skip: number;
  limit: number;
}

export const fetchTodos = async (): Promise<ApiTask[]> => {
  const response = await fetch('https://dummyjson.com/todos');
  if (!response.ok) {
    throw new Error('Failed to fetch tasks');
  }
  const data: ApiTodosResponse = await response.json();
  return data.todos;
};
