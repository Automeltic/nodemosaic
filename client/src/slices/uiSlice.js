import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    nodePanelOpen: true,
    theme: 'dark',
    notifications: [],
    activeDialog: null,
  },
  reducers: {
    toggleSidebar(state) { state.sidebarOpen = !state.sidebarOpen; },
    toggleNodePanel(state) { state.nodePanelOpen = !state.nodePanelOpen; },
    addNotification(state, action) {
      state.notifications.push({ id: Date.now(), ...action.payload });
    },
    removeNotification(state, action) {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    setActiveDialog(state, action) { state.activeDialog = action.payload; },
  },
});

export const { toggleSidebar, toggleNodePanel, addNotification, removeNotification, setActiveDialog } = uiSlice.actions;
export default uiSlice.reducer;
