import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Box, CssBaseline, ThemeProvider, Container, CircularProgress } from '@mui/material';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebaseService';
import theme from './theme'; // Ton nouveau fichier de thème

// Import des nouveaux composants de design
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Import des routes et pages
import AppRoutes from './routes';
import Login from './pages/Login';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Écran de chargement
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', bgcolor: '#f8fafc' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Si l'utilisateur n'est pas connecté, afficher uniquement le Login
  if (!user) {
    return (
      <ThemeProvider theme={theme}>
        <Router>
          <CssBaseline />
          <Login />
        </Router>
      </ThemeProvider>
    );
  }

  // Logique de rôle
  const isAdmin = user.email === 'admin@admin.com';

  return (
    <ThemeProvider theme={theme}>
      <Router>
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
          <CssBaseline />
          
          {/* 1. La nouvelle barre latérale (Sidebar) */}
          <Sidebar isAdmin={isAdmin} />

          {/* 2. Zone de contenu principale (Main Content) */}
          <Box 
            component="main" 
            sx={{ 
              flexGrow: 1, 
              display: 'flex', 
              flexDirection: 'column',
              width: { sm: `calc(100% - 280px)` } // S'adapte à la largeur de la sidebar
            }}
          >
            {/* 3. Le nouveau Header moderne */}
           <Header user={user} isAdmin={isAdmin} />

            {/* 4. Conteneur des pages avec marge pour respirer */}
            <Container maxWidth="xl" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
              {/* On passe isAdmin aux routes pour la sécurité */}
              <AppRoutes isAdmin={isAdmin} />
            </Container>
          </Box>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;