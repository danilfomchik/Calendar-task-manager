import {
  BaseQueryApi,
  BaseQueryFn,
  EndpointDefinitions,
  FetchArgs,
  FetchBaseQueryError,
  RootState,
  createApi,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';

import {TAIQueryError, isAIQueryError} from './aiFailure';
import {TAIInsights, parseAIContent} from './parseAIContent';

type TAIResponse = {
  choices?: {message?: {content?: string}}[];
};

const REDUCER_PATH = 'holidaysApi';

// Groq has no timeout of its own; past this the request fails like a dropped connection (TIMEOUT_ERROR)
const REQUEST_TIMEOUT_MS = 20_000;

const fetchGroq = fetchBaseQuery({
  baseUrl: 'https://api.groq.com/openai/v1/',
  timeout: REQUEST_TIMEOUT_MS,
  prepareHeaders: headers => {
    headers.set('Authorization', `Bearer ${import.meta.env.VITE_REACT_APP_GROQ_API_KEY}`);
    headers.set('Content-Type', 'application/json');

    return headers;
  },
});

// How many requests for this cache entry (one date) had already failed in a row, read from the entry's last error in
// the store: a pending refetch keeps the previous error until it settles and a success deletes it, so the count lives
// and resets with the store (and the entry's 24h cache) rather than in module state
const failuresSoFar = ({getState, queryCacheKey}: BaseQueryApi) => {
  if (!queryCacheKey) return 0;

  const {queries} = (getState() as RootState<EndpointDefinitions, string, typeof REDUCER_PATH>)[REDUCER_PATH];
  const error = queries[queryCacheKey]?.error;

  return isAIQueryError(error) ? error.attempt : 0;
};

// The text of the chat completion's first choice, if the response has one
const answerContent = (response: TAIResponse | undefined) => response?.choices?.[0]?.message?.content;

// The answer parsed once, here: a 200 whose content is not the expected JSON is an error too (PARSING_ERROR), so it
// counts toward the streak like a dropped connection and a second one reads "Still failing"
const baseQuery: BaseQueryFn<string | FetchArgs, TAIInsights, TAIQueryError> = async (args, api, extraOptions) => {
  const result = await fetchGroq(args, api, extraOptions);
  const content = answerContent(result.data as TAIResponse | undefined);
  const insights = result.error ? null : parseAIContent(content);

  if (insights) return {data: insights, meta: result.meta};

  const error: FetchBaseQueryError = result.error ?? {
    status: 'PARSING_ERROR',
    originalStatus: result.meta?.response?.status ?? 200,
    data: content ?? '',
    error: 'AI answer could not be read',
  };

  return {error: {...error, attempt: failuresSoFar(api) + 1}, meta: result.meta};
};

export const holidaysApi = createApi({
  reducerPath: REDUCER_PATH,
  baseQuery,
  endpoints: builder => ({
    getDayHolidaysInfo: builder.query<TAIInsights, string | undefined>({
      query: (date: string | undefined) => ({
        url: 'chat/completions',
        method: 'POST',
        body: {
          // model: 'openai/gpt-oss-20b',
          model: 'openai/gpt-oss-120b',
          temperature: 0,
          messages: [
            {
              role: 'system',
              content: `
Provide structured information about the requested date.

Rules:
- Return exactly ONE holiday for the date.
- The holiday must be the most significant or widely recognized one for that date.
- The holiday MUST NOT include or reference Russia, the Russian Federation, the Soviet Union, or any events related to these countries.
- If the most significant holiday is related to Russia or the Soviet Union, choose the next most significant holiday that is unrelated to them.
- Prefer holidays that are internationally recognized or celebrated in multiple countries rather than niche or local observances.
- Do not return multiple holidays.
- Set the holiday's "region" to where it is observed: one country name in English (e.g. "Japan"), or "Worldwide" for an international observance.

- Return exactly ONE interesting historical fact.
- The fact must be the most historically significant or widely known fact about that date.
- The fact MUST NOT include or reference Russia, the Russian Federation, the Soviet Union, or any events related to these countries.
- If the most significant fact is related to Russia or the Soviet Union, choose the next most significant fact that is unrelated to them.
- Do not return multiple facts.

Follow the provided JSON schema strictly.
`,
            },
            {
              role: 'user',
              content: `Get the most significant holiday and the most significant historical fact for ${date}`,
            },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'day_info',
              strict: true,
              schema: {
                type: 'object',
                properties: {
                  holiday: {
                    type: 'object',
                    properties: {
                      name: {type: 'string'},
                      description: {type: 'string'},
                      region: {
                        type: 'string',
                        description: 'Where the holiday is observed: one country name, or "Worldwide"',
                      },
                    },
                    required: ['name', 'description', 'region'],
                    additionalProperties: false,
                  },
                  fact: {
                    type: 'string',
                    description: 'The single most significant historical fact for this date',
                  },
                },
                required: ['holiday', 'fact'],
                additionalProperties: false,
              },
            },
          },
        },
      }),
      keepUnusedDataFor: 86400, // 24h cache
    }),
  }),
});

export const {useGetDayHolidaysInfoQuery} = holidaysApi;
