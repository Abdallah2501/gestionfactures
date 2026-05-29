import React, { useState, useEffect, useRef } from 'react';
import { Grid, Box, Paper, Typography, TextField, MenuItem, Button, Divider, IconButton, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import SignatureCanvas from 'react-signature-canvas';
import { useNavigate } from 'react-router-dom';
import { firebaseService } from '../services/firebaseService';
import { jsonService } from '../services/jsonService';
import { calculerLigne } from '../utils/calculs';
import emailjs from 'emailjs-com'; // Conserve emailjs-com si c'est celle installée

const CreateFacture = () => {
  const navigate = useNavigate();
  const signatureRef = useRef(null);

  const [clientId, setClientId] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [ice, setIce] = useState('');
  const [ifFiscal, setIfFiscal] = useState('');
  const [rc, setRc] = useState('');
  const [articlesCatalogue, setArticlesCatalogue] = useState([]);
  const [lignes, setLignes] = useState([{ articleId: '', quantite: 1, ht: 0, tva: 0, ttc: 0 }]);

  useEffect(() => {
    jsonService.getArticles().then(data => setArticlesCatalogue(data));
  }, []);

  const updateLigne = (index, field, value) => {
    const nouvellesLignes = [...lignes];
    nouvellesLignes[index][field] = value;
    if (field === 'articleId' || field === 'quantite') {
      const art = articlesCatalogue.find(a => a.id === nouvellesLignes[index].articleId);
      if (art) {
        const calculs = calculerLigne(art, nouvellesLignes[index].quantite);
        Object.assign(nouvellesLignes[index], calculs);
      }
    }
    setLignes(nouvellesLignes);
  };

  const totalFinalTTC = lignes.reduce((acc, curr) => acc + (curr.ttc || 0), 0);

  // 🛠️ FONCTION D'ENVOI CORRIGÉE ET LIÉE AU .ENV
  const sendConfirmationEmail = (facture) => {
    if (!clientEmail) return Promise.resolve();

    // Récupération dynamique depuis ton fichier .env (avec fallback sur tes identifiants si le .env n'est pas lu)
    const serviceId = import.meta.env?.VITE_EMAILJS_SERVICE_ID || 'service_usl4ps8';
    const templateId = import.meta.env?.VITE_EMAILJS_TEMPLATE_ID || 'template_kufu35a';
    const publicKey = import.meta.env?.VITE_EMAILJS_PUBLIC_KEY || '6q-9KyYx22ccmxl9J';

    const templateParams = {
      to_email: clientEmail,
      to_name: clientId,
      facture_numero: facture.numero,
      facture_date: facture.date,
      facture_total: `${totalFinalTTC.toFixed(2)} MAD`,
      societe_nom: 'TechMaroc Solutions SARL',
      societe_email: 'contact@techmaroc.ma',
      societe_tel: '+212 5 22 45 67 89',
    };

    // Syntaxe exacte pour emailjs-com : 4 arguments bien positionnés
    emailjs.send(
      serviceId,
      templateId,
      templateParams,
      publicKey
    )
    .then((response) => {
      console.log('E-mail envoyé avec succès ! Status:', response.status, response.text);
    })
    .catch((error) => {
      console.error('Erreur d\'envoi de l\'e-mail via EmailJS:', error);
    });
  };

  const handleSave = async () => {
    if (!clientId || signatureRef.current.isEmpty()) {
      alert("Veuillez remplir le nom et signer.");
      return;
    }
    try {
      const canvas = signatureRef.current.getCanvas();
      const signatureData = canvas.toDataURL('image/png');

      // 🛠️ UNIQUE MODIFICATION : Ajout du nom textuel de l'article pour le PDF
      const articlesEnriches = lignes
        .filter(l => l.articleId)
        .map(l => {
          const artTrouve = articlesCatalogue.find(a => a.id === l.articleId);
          return {
            ...l,
            designation: artTrouve ? artTrouve.designation : "Article inconnu"
          };
        });

      const facture = {
        numero: `FAC-${Date.now().toString().slice(-4)}`,
        client: clientId,
        client_email: clientEmail,
        ice,
        if_fiscal: ifFiscal,
        rc,
        date: new Date().toLocaleDateString('fr-FR'),
        articles: articlesEnriches, // Utilisé pour envoyer à Firebase et au script de génération PDF
        total: totalFinalTTC,
        signature: signatureData,
        statut: 'En attente'
      };

      await firebaseService.createFacture(facture);
      await sendConfirmationEmail(facture);
      navigate('/dashboard');
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Grid container spacing={4}>
        {/* FORMULAIRE */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 4, borderRadius: 4 }}>
            <Typography variant="h5" sx={{ mb: 4, fontWeight: 700 }}>Nouvelle Facture</Typography>

            {/* INFOS CLIENT */}
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>Informations Client</Typography>

            <TextField
              label="Nom du Client"
              fullWidth
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              label="Email du Client"
              fullWidth
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              sx={{ mb: 2 }}
            />

            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="ICE"
                  fullWidth
                  value={ice}
                  onChange={(e) => setIce(e.target.value)}
                  helperText="Identifiant TVA"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="IF"
                  fullWidth
                  value={ifFiscal}
                  onChange={(e) => setIfFiscal(e.target.value)}
                  helperText="Identifiant Fiscal"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="RC"
                  fullWidth
                  value={rc}
                  onChange={(e) => setRc(e.target.value)}
                  helperText="Registre de Commerce"
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* ARTICLES */}
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>Articles</Typography>
            {lignes.map((ligne, index) => (
              <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                <TextField select label="Article" sx={{ flex: 3 }} size="small" value={ligne.articleId} onChange={(e) => updateLigne(index, 'articleId', e.target.value)}>
                  {articlesCatalogue.map(a => <MenuItem key={a.id} value={a.id}>{a.designation}</MenuItem>)}
                </TextField>
                <TextField type="number" label="Qté" sx={{ flex: 1 }} size="small" value={ligne.quantite} onChange={(e) => updateLigne(index, 'quantite', e.target.value)} />
                <IconButton color="error" onClick={() => setLignes(lignes.filter((_, i) => i !== index))}><DeleteOutlineIcon /></IconButton>
              </Box>
            ))}

            <Button startIcon={<AddIcon />} onClick={() => setLignes([...lignes, { articleId: '', quantite: 1, ht: 0, tva: 0, ttc: 0 }])}>
              Ajouter un article
            </Button>

            <Divider sx={{ my: 4 }} />

            {/* SIGNATURE */}
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>Signature</Typography>
            <Box sx={{ border: '1px solid #e2e8f0', borderRadius: 2, bgcolor: '#f8fafc', overflow: 'hidden' }}>
              <SignatureCanvas ref={signatureRef} canvasProps={{ width: 500, height: 150, className: 'sigCanvas' }} />
            </Box>
            <Button size="small" color="error" onClick={() => signatureRef.current.clear()}>Effacer</Button>

            <Button variant="contained" fullWidth size="large" onClick={handleSave} sx={{ mt: 4, py: 2 }}>
              Enregistrer la Facture
            </Button>
          </Paper>
        </Grid>

        {/* APERÇU LIVE */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Box sx={{ position: 'sticky', top: 24 }}>
            <Paper sx={{ p: 4, minHeight: '600px', borderTop: '10px solid #2563eb', display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>TechMaroc Solutions</Typography>
                  <Typography variant="caption" color="textSecondary">Casablanca, Maroc</Typography>
                </Box>
                <Typography variant="h5" color="primary" sx={{ fontWeight: 800 }}>FACTURE</Typography>
              </Box>

              <Typography variant="caption" color="textSecondary">DESTINATAIRE</Typography>
              <Typography variant="h6">{clientId || "Nom du client..."}</Typography>
              {ice && <Typography variant="caption" color="textSecondary">ICE: {ice}</Typography>}
              {ifFiscal && <Typography variant="caption" color="textSecondary"> | IF: {ifFiscal}</Typography>}
              {rc && <Typography variant="caption" color="textSecondary"> | RC: {rc}</Typography>}

              <Box sx={{ mb: 4 }} />

              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Désignation</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {lignes.filter(l => l.articleId).map((l, i) => (
                    <TableRow key={i}>
                      <TableCell>{articlesCatalogue.find(a => a.id === l.articleId)?.designation}</TableCell>
                      <TableCell align="right">{l.ttc.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Box sx={{ mt: 'auto', pt: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography>Total HT</Typography>
                  <Typography>{(totalFinalTTC / 1.2).toFixed(2)} MAD</Typography>
                </Box>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">Total TTC</Typography>
                  <Typography variant="h6" color="primary">{totalFinalTTC.toFixed(2)} MAD</Typography>
                </Box>
              </Box>
            </Paper>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CreateFacture;