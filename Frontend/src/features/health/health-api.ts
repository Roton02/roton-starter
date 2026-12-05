import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { publicEnv } from '@/config/env.public';

export type HealthResponse = {
  message: string;
};

// RTK Query: caching, loading and error state for requests made from the browser.
export const healthApi = createApi({
  reducerPath: 'healthApi',
  baseQuery: fetchBaseQuery({ baseUrl: publicEnv.apiUrl }),
  endpoints: builder => ({
    getHealth: builder.query<HealthResponse, void>({
      query: () => '/',
    }),
  }),
});

export const { useGetHealthQuery } = healthApi;
