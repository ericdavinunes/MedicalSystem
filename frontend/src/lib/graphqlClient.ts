import { getToken } from './storage';

const graphqlUrl = import.meta.env.VITE_GRAPHQL_URL ?? 'http://localhost:4000/graphql';

interface GraphQLSuccess<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

export async function graphqlRequest<T>(query: string, variables?: object) {
  const token = getToken();

  const response = await fetch(graphqlUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });

  const payload = (await response.json()) as GraphQLSuccess<T>;

  if (!response.ok || payload.errors?.length) {
    const message = payload.errors?.map((error) => error.message).join('\n') || 'Erro ao processar a requisição.';
    throw new Error(message);
  }

  if (!payload.data) {
    throw new Error('Nenhum dado retornado pela API.');
  }

  return payload.data;
}
