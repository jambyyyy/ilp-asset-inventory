import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  isLoggedIn: true,
  routes: [
    {
      title: "Dashboard",
      url: "/",
      icon: "dashboard",
      isActive: true,
      isCollapsible: false,
    },
    {
      title: "Link 1",
      url: "/link1",
      icon: "folder",
      isActive: false,
      isCollapsible: true,
      items: [
        {
          title: "History",
          url: "#",
        },
        {
          title: "Starred",
          url: "#",
        },
        {
          title: "Settings",
          url: "#",
        },
      ],
    },
    {
      title: "Link 2",
      url: "/link2",
      icon: "folder",
      isActive: false,
      isCollapsible: false,
    },
  ],
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    updateUser: (state, action) => {
      state.user = action.payload;
    },
    updateIsLoggedIn: (state, action) => {
      state.isLoggedIn = action.payload;
    },
    setSelectedRoute: (state, action) => {
      const route = action.payload;
      state.routes = state.routes.map((item) => {
        return {
          ...item,
          isActive: item.url === route?.url,
        };
      });
    },
  },
});

export const { updateUser, updateIsLoggedIn, setSelectedRoute } =
  userSlice.actions;
export default userSlice.reducer;
