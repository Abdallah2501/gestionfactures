import React, { useState } from 'react';
import { TextField, Button, Paper, Typography, Box } from '@mui/material';
import { authService } from '../services/authService';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await authService.login(email, password);
      navigate('/'); // Rediriger vers le dashboard après connexion
    } catch (error) {
      alert("Erreur de connexion : " + error.message);
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
      <Paper sx={{ p: 4, width: '100%', maxWidth: 400 }}>
        <Typography variant="h5" gutterBottom align="center">Connexion</Typography>
        <form onSubmit={handleLogin}>
          <TextField 
            fullWidth label="Email" margin="normal" 
            value={email} onChange={(e) => setEmail(e.target.value)} 
          />
          <TextField 
            fullWidth label="Mot de passe" type="password" margin="normal" 
            value={password} onChange={(e) => setPassword(e.target.value)} 
          />
          <Button 
            fullWidth variant="contained" color="primary" 
            type="submit" sx={{ mt: 2 }}
          >
            Se connecter
          </Button>
        </form>
      </Paper>
    </Box>
  );
};

export default Login;