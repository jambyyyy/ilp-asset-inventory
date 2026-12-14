import { api } from "@/redux/api/api";
import { updateUser } from "@/redux/slices/user";

const timeout = 3600000;
export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: ({ ...body }) => ({
        url: "token/",
        method: "POST",
        body: body,
        timeout: timeout,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled, getState }) {
        try {
          const { data } = await queryFulfilled;
          localStorage.setItem("user", JSON.stringify(data));
          dispatch(updateUser(data));
        } catch (error) {
          // console.error(`Error:`, error)
        }
      },
      transformResponse: (response, meta, arg) => response,
      transformErrorResponse: (response, meta, arg) => response,
    }),
    changePassword: builder.mutation({
      query: ({ ...body }) => ({
        url: "users/change-password/",
        method: "POST",
        body: body,
        timeout: timeout,
      }),
      transformResponse: (response, meta, arg) => response,
      transformErrorResponse: (response, meta, arg) => response,
    }),
  }),
  overrideExisting: true,
});

export const { useLoginMutation, useChangePasswordMutation } = authApi;
