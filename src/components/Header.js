import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Box, IconButton, Badge, Avatar, Typography, Menu, MenuItem, ListItemText, Divider } from '@mui/material';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import LogoutIcon from '@mui/icons-material/Logout';
import { authService } from '../services/authService';
import { firebaseService } from '../services/firebaseService';
import { useNavigate } from 'react-router-dom';

const Header = ({ user, isAdmin }) => {
  const navigate = useNavigate();
  const [anchorElNotif, setAnchorElNotif] = useState(null);
  const [facturesAttente, setFacturesAttente] = useState([]);

  useEffect(() => {
    if (!isAdmin) return;

    const fetchAttente = () => {
      firebaseService.getFactures().then(data => {
        const attente = Object.values(data || {}).filter(f =>
          !f.statut || f.statut === 'En attente' || f.statut === 'en attente'
        );
        setFacturesAttente(attente);
      }).catch(console.error);
    };

    fetchAttente();
    const interval = setInterval(fetchAttente, 30000);
    return () => clearInterval(interval);
  }, [isAdmin]);

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  return (
    <AppBar position="sticky" sx={{ bgcolor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(8px)', color: 'text.primary', boxShadow: 'none', borderBottom: '1px solid #e2e8f0', zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar sx={{ justifyContent: 'flex-end' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>

          {isAdmin && (
            <>
              <IconButton onClick={(e) => setAnchorElNotif(e.currentTarget)}>
                <Badge badgeContent={facturesAttente.length} color="error">
                  <NotificationsNoneIcon />
                </Badge>
              </IconButton>

              <Menu
                anchorEl={anchorElNotif}
                open={Boolean(anchorElNotif)}
                onClose={() => setAnchorElNotif(null)}
                PaperProps={{ sx: { width: 320, mt: 1.5, borderRadius: 3 } }}
              >
                <Typography sx={{ p: 2, fontWeight: 700 }}>
                  Factures en attente ({facturesAttente.length})
                </Typography>
                <Divider />
                {facturesAttente.length > 0 ? (
                  facturesAttente.map((f, i) => (
                    <MenuItem key={i} onClick={() => { navigate('/invoices'); setAnchorElNotif(null); }}>
                      <ListItemText
                        primary={f.client_id || f.client || 'Client inconnu'}
                        secondary={`Montant: ${f.total_ttc || f.total || 0} MAD`}
                      />
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem disabled>Aucune facture en attente</MenuItem>
                )}
              </Menu>
            </>
          )}

          <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

          <IconButton onClick={handleLogout} color="error" title="Déconnexion">
            <LogoutIcon />
          </IconButton>

          <Box sx={{ ml: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 35, height: 35 }}>
              {user?.email?.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="body2" sx={{ fontWeight: 600, display: { xs: 'none', md: 'block' } }}>
              {isAdmin ? 'Admin' : 'Utilisateur'}
            </Typography>
          </Box>

        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;