import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { updateIsLoggedIn, updateUser } from "@/redux/slices/user";
import { toast } from "sonner";
import { getApiUrl } from "@/lib/utils";

const baseQuery = fetchBaseQuery({
  baseUrl: `${getApiUrl()}/api/v1/`,
  prepareHeaders: async (headers, { getState }) => {
    const state = getState();
    let accessToken = state.user?.user?.access;
    if (!accessToken && typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      accessToken = storedUser ? JSON.parse(storedUser)?.access : null;
    }
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
    return headers;
  },
});

const baseQueryWithRefreshToken = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);
  const refreshToken = api.getState().user?.user?.refresh;

  if (result?.error?.status === 403 || result?.error?.status === 401) {
    // send refresh token
    const refreshResult = await baseQuery(
      {
        url: "token/refresh/",
        method: "POST",
        body: { refresh: refreshToken },
      },
      api,
      extraOptions,
    );
    if (refreshResult?.data) {
      const user = api.getState().user?.user;
      api.dispatch(
        updateUser({
          ...user,
          access: refreshResult?.data?.access,
        }),
      );
      // retry the original query with new access token
      result = await baseQuery(args, api, extraOptions);
    } else {
      toast.message("You have been logged out, Please log in again.");
      localStorage.removeItem("user");
      api.dispatch(updateIsLoggedIn(false));
    }
  }
  return result;
};

export const api = createApi({
  baseQuery: baseQueryWithRefreshToken,
  endpoints: (builder) => ({}),
});
