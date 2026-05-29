import React, { useState, useEffect } from 'react';
import { TextField, Button, Paper, Typography, Box, List, ListItem, ListItemText } from '@mui/material';
import { db } from '../services/firebaseService';
import { ref, push, onValue } from 'firebase/database';

const ManageArticles = () => {
  const [nom, setNom] = useState('');
  const [prix, setPrix] = useState('');
  const [listeArticles, setListeArticles] = useState([]);

  // Charger les articles existants depuis Firebase
  useEffect(() => {
    const artRef = ref(db, 'catalogue_articles');
    onValue(artRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setListeArticles(Object.values(data));
      }
    });
  }, []);

  const ajouterAuCatalogue = async () => {
    if(!nom || !prix) return;
    const newArt = { nom, prix: parseFloat(prix), tva: 20 };
    await push(ref(db, 'catalogue_articles'), newArt);
    setNom(''); setPrix('');
    alert("Article ajouté au catalogue !");
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6">Ajouter un article au catalogue</Typography>
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <TextField label="Nom de l'article" value={nom} onChange={(e) => setNom(e.target.value)} />
          <TextField label="Prix HT" type="number" value={prix} onChange={(e) => setPrix(e.target.value)} />
          <Button variant="contained" onClick={ajouterAuCatalogue}>Ajouter</Button>
        </Box>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6">Articles disponibles ({listeArticles.length})</Typography>
        <List>
          {listeArticles.map((art, index) => (
            <ListItem key={index} divider>
              <ListItemText primary={art.nom} secondary={`${art.prix} MAD (TVA 20%)`} />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
};

export default ManageArticles;