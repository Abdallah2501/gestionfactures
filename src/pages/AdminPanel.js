import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, 
  TableHead, TableRow, Button, Stack, Alert, IconButton, Tooltip
} from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { firebaseService } from '../services/firebaseService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const AdminPanel = () => {
  const [factures, setFactures] = useState([]);
  const [msg, setMsg] = useState(null);

  const loadFactures = async () => {
    try {
      const data = await firebaseService.getFactures();
      if (data) {
        const list = Object.entries(data).map(([key, values]) => ({
          id: key, 
          ...values
        }));
        // ON NE FILTRE PLUS pour que les boutons restent visibles même après action
        setFactures(list.reverse());
      }
    } catch (e) {
      console.error("Erreur de chargement:", e);
    }
  };

  useEffect(() => {
    loadFactures();
  }, []);

  const handleAction = async (id, nouveauStatut) => {
    try {
      await firebaseService.updateStatutFacture(id, nouveauStatut);
      setMsg(`Facture mise à jour : ${nouveauStatut}`);
      loadFactures(); 
      setTimeout(() => setMsg(null), 3000);
    } catch (e) {
      alert("Erreur lors de la mise à jour");
    }
  };

  // Fonction PDF intégrée pour le bouton
  const downloadPDF = (f) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("FACTURE", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(`Client ID: ${f.client_id || f.client || "Inconnu"}`, 20, 40);
    doc.text(`N° Facture: ${f.numero || f.id || 'N/A'}`, 20, 50);
    doc.text(`Date: ${f.date_creation ? new Date(f.date_creation).toLocaleDateString('fr-FR') : '---'}`, 20, 60);
    
    autoTable(doc, {
      startY: 70,
      head: [['Désignation', 'Total']],
      body: [['Montant TTC Facturé', `${f.total_ttc || f.total || 0} MAD`]],
      theme: 'grid'
    });

    const signatureImage = f.signature_client || f.signature;
    if (signatureImage) {
      doc.text("Signature Client:", 20, doc.lastAutoTable.finalY + 10);
      doc.addImage(signatureImage, 'PNG', 20, doc.lastAutoTable.finalY + 15, 50, 20);
    }
    doc.save(`Facture_${f.numero || 'export'}.pdf`);
  };

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" fontWeight={800} mb={4}>Gestion & Validation</Typography>
      
      {msg && <Alert severity="info" sx={{ mb: 2 }}>{msg}</Alert>}
      
      <Paper sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>N° Facture</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Client</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Montant</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Statut actuel</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {factures.map((f) => (
              <TableRow key={f.id} hover>
                <TableCell>{f.numero || 'N/A'}</TableCell>
                <TableCell>{f.client_id || f.client || "Inconnu"}</TableCell>
                <TableCell>{f.total_ttc || f.total || 0} MAD</TableCell>
                <TableCell>
                   <Typography variant="body2" color="textSecondary">{f.statut || "En attente"}</Typography>
                </TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center">
                    {/* 1. BOUTON VALIDER */}
                    <Button 
                      variant="contained" 
                      color="success" 
                      size="small"
                      startIcon={<CheckIcon />}
                      onClick={() => handleAction(f.id, 'Validée')}
                    >
                      Valider
                    </Button>

                    {/* 2. BOUTON ANNULER */}
                    <Button 
                      variant="outlined" 
                      color="error" 
                      size="small"
                      startIcon={<CloseIcon />}
                      onClick={() => handleAction(f.id, 'Annulée')}
                    >
                      Annuler
                    </Button>

                    {/* 3. BOUTON PDF */}
                    <Tooltip title="Télécharger PDF">
                      <IconButton 
                        color="primary" 
                        onClick={() => downloadPDF(f)}
                        sx={{ bgcolor: '#e3f2fd', '&:hover': { bgcolor: '#bbdefb' } }}
                      >
                        <PictureAsPdfIcon />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default AdminPanel;