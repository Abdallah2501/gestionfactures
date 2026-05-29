import React from 'react';
import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography, Box, Divider } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import { authService } from '../services/authService'; // Import de la déconnexion

const drawerWidth = 280;

const Sidebar = ({ isAdmin }) => { // Récupération de isAdmin via les props
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  const menuItems = [
    // CORRECTION : Le chemin doit être "/" pour correspondre à ton fichier routes/index.js
    { text: 'Tableau de Bord', icon: <DashboardIcon />, path: '/', show: isAdmin },
    { text: 'Nouvelle Facture', icon: <AddCircleOutlineIcon />, path: '/create', show: true },
    { text: 'Historique', icon: <ReceiptLongIcon />, path: '/invoices', show: true },
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { 
          width: drawerWidth, 
          boxSizing: 'border-box',
          borderRight: '1px solid #e2e8f0',
          bgcolor: '#ffffff'
        },
      }}
    >
      <Toolbar sx={{ my: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ width: 35, height: 35, bgcolor: 'primary.main', borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ReceiptLongIcon sx={{ color: 'white' }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#1e293b', letterSpacing: '-0.5px' }}>
            FacturePro
          </Typography>
        </Box>
      </Toolbar>

      <Box sx={{ overflow: 'auto', px: 2 }}>
        <Typography variant="caption" sx={{ px: 2, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
          Menu Principal
        </Typography>
        <List sx={{ mt: 1 }}>
          {menuItems.filter(item => item.show).map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => navigate(item.path)}
                selected={location.pathname === item.path}
                sx={{
                  borderRadius: 2.5,
                  '&.Mui-selected': {
                    bgcolor: 'primary.light',
                    color: 'primary.main',
                    '& .MuiListItemIcon-root': { color: 'primary.main' },
                  },
                  '&:hover': { bgcolor: '#f1f5f9' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 45, color: '#64748b' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: location.pathname === item.path ? 700 : 500 }} 
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider sx={{ my: 3, mx: 2 }} />

        <Typography variant="caption" sx={{ px: 2, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
          Paramètres
        </Typography>
        <List sx={{ mt: 1 }}>
          <ListItem disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton sx={{ borderRadius: 2.5 }}>
              <ListItemIcon sx={{ minWidth: 45, color: '#64748b' }}><SettingsIcon /></ListItemIcon>
              <ListItemText primary="Configuration" primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: 500 }} />
            </ListItemButton>
          </ListItem>
          
          {/* CORRECTION : Ajout de handleLogout ici */}
          <ListItem disablePadding>
            <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2.5, color: '#ef4444' }}>
              <ListItemIcon sx={{ minWidth: 45, color: 'inherit' }}><LogoutIcon /></ListItemIcon>
              <ListItemText primary="Déconnexion" primaryTypographyProps={{ fontSize: '0.95rem', fontWeight: 500 }} />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>

      <Box sx={{ mt: 'auto', p: 3, borderTop: '1px solid #f1f5f9' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 40, height: 40, bgcolor: '#e2e8f0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
            {isAdmin ? "AD" : "US"}
          </Box>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>Abdel B.</Typography>
            <Typography variant="caption" color="textSecondary">
              {isAdmin ? "Administrateur" : "Utilisateur"}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;