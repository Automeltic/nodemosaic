import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../slices/authSlice';
import { toggleSidebar } from '../slices/uiSlice';
import {
  Box, Drawer, AppBar, Toolbar, Typography, IconButton, List, ListItem, ListItemIcon, ListItemText,
  Avatar, Menu, MenuItem, Divider, Chip,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CloudIcon from '@mui/icons-material/Cloud';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';

const DRAWER_WIDTH = 260;

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { sidebarOpen } = useSelector((state) => state.ui);
  const [anchorEl, setAnchorEl] = React.useState(null);

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Workflows', icon: <AccountTreeIcon />, path: '/workflows' },
    { text: 'Deployments', icon: <CloudIcon />, path: '/deployments' },
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, background: '#1a1a2e', borderBottom: '1px solid rgba(255,255,255,0.08)' }} elevation={0}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={() => dispatch(toggleSidebar())} sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <AccountTreeIcon sx={{ color: '#7c4dff', mr: 1 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, flexGrow: 1 }}>
            NodeMosaic
          </Typography>
          {user && (
            <>
              <Chip label={user.role} size="small" sx={{ mr: 2, textTransform: 'capitalize' }} color="primary" variant="outlined" />
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                <Avatar sx={{ width: 32, height: 32, bgcolor: '#7c4dff' }}>{user.name?.[0]?.toUpperCase()}</Avatar>
              </IconButton>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                <MenuItem disabled><Typography variant="body2">{user.email}</Typography></MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout}><ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>Logout</MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </AppBar>
      <Drawer variant="persistent" anchor="left" open={sidebarOpen} sx={{
        width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', background: '#1a1a2e', borderRight: '1px solid rgba(255,255,255,0.08)' },
      }}>
        <Toolbar />
        <List sx={{ mt: 1 }}>
          {menuItems.map((item) => (
            <ListItem key={item.text} onClick={() => navigate(item.path)} sx={{
              cursor: 'pointer', mx: 1, mb: 0.5, borderRadius: 2,
              bgcolor: location.pathname === item.path ? 'rgba(124,77,255,0.12)' : 'transparent',
              '&:hover': { bgcolor: 'rgba(124,77,255,0.08)' },
            }}>
              <ListItemIcon sx={{ color: location.pathname === item.path ? '#7c4dff' : 'text.secondary', minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} sx={{ '& .MuiListItemText-primary': { fontWeight: location.pathname === item.path ? 600 : 400 } }} />
            </ListItem>
          ))}
        </List>
      </Drawer>
      <Box sx={{ flexGrow: 1, ml: sidebarOpen ? 0 : -`${DRAWER_WIDTH}px`, transition: 'margin 0.3s' }}>
        <Toolbar />
        <Box sx={{ p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
