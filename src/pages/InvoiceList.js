import React, { useState, useEffect } from 'react';
import { 
  Box, Paper, Typography, Table, TableBody, TableCell, 
  TableHead, TableRow, Chip, IconButton, CircularProgress, Button, Stack, TextField
} from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { firebaseService } from '../services/firebaseService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const InvoiceList = ({ isAdmin }) => {
  const [factures, setFactures] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await firebaseService.getFactures();
      if (data) {
        const formatTable = Object.entries(data).map(([id, values]) => ({
          id,
          ...values
        }));
        setFactures(formatTable.reverse());
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const facturesFiltrees = factures.filter((f) => {
    const search = searchTerm.toLowerCase();
    const nomClient = (f.client_id || f.client || "").toLowerCase();
    const numFacture = (f.numero || "").toLowerCase();
    return nomClient.includes(search) || numFacture.includes(search);
  });

  const handleAction = async (id, nouveauStatut) => {
    try {
      await firebaseService.updateStatutFacture(id, nouveauStatut);
      loadData();
    } catch (e) {
      alert("Erreur lors de la mise à jour");
    }
  };

  const downloadPDF = (f) => {
    const doc = new jsPDF();
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();

    // ── HEADER BACKGROUND ──
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageW, 45, 'F');

    // ── ACCENT BAR ──
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 45, pageW, 3, 'F');

    // ── NOM ENTREPRISE ──
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(26);
    doc.setFont('helvetica', 'bold');
    doc.text('TechMaroc Solutions', 15, 28);

    // ── TITRE FACTURE ──
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text('FACTURE OFFICIELLE', pageW - 15, 20, { align: 'right' });
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(`N° ${f.numero || f.id || 'N/A'}`, pageW - 15, 32, { align: 'right' });

    // ── CARTE CLIENT (gauche) ──
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(12, 55, 85, 55, 3, 3, 'F');
    doc.setTextColor(99, 102, 241);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('CLIENT', 18, 64);
    doc.setDrawColor(99, 102, 241);
    doc.line(18, 66, 50, 66);
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(f.client_id || f.client || 'Inconnu', 18, 75);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    if (f.ice)       doc.text(`ICE : ${f.ice}`, 18, 84);
    if (f.if_fiscal) doc.text(`IF  : ${f.if_fiscal}`, 18, 91);
    if (f.rc)        doc.text(`RC  : ${f.rc}`, 18, 98);

    // ── CARTE DÉTAILS (droite) ──
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(110, 55, 85, 55, 3, 3, 'F');
    doc.setTextColor(99, 102, 241);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('DÉTAILS', 116, 64);
    doc.setDrawColor(99, 102, 241);
    doc.line(116, 66, 148, 66);

    const dateAffichage = f.date_creation
      ? new Date(f.date_creation).toLocaleDateString('fr-FR')
      : f.date || '---';

    const statutColor = (f.statut === 'Validée' || f.statut === 'Payée')
      ? [34, 197, 94] : f.statut === 'Annulée'
      ? [239, 68, 68] : [234, 179, 8];

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Date :', 116, 74);
    doc.text('Statut :', 116, 83);
    doc.text('Échéance :', 116, 92);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(dateAffichage, 155, 74, { align: 'right' });
    doc.setTextColor(...statutColor);
    doc.text(f.statut || 'En attente', 155, 83, { align: 'right' });
    doc.setTextColor(15, 23, 42);
    doc.text('30 jours', 155, 92, { align: 'right' });

    // ── TABLEAU ARTICLES ──
    const articlesBody = f.articles && f.articles.length > 0
      ? f.articles
          .filter(a => a.articleId || a.designation)
          .map((a, i) => [
            String(i + 1).padStart(2, '0'),
            a.designation || a.articleId || 'Prestation',
            a.quantite || 1,
            `${Number(a.ht || 0).toFixed(2)} MAD`,
            `${a.tva || 20}%`,
            `${Number(a.ttc || 0).toFixed(2)} MAD`,
          ])
      : [['01', 'Prestation facturée', '1',
          `${((f.total_ttc || f.total || 0) / 1.2).toFixed(2)} MAD`,
          '20%',
          `${f.total_ttc || f.total || 0} MAD`]];

    autoTable(doc, {
      startY: 120,
      head: [['#', 'Désignation', 'Qté', 'Prix HT', 'TVA', 'Total TTC']],
      body: articlesBody,
      theme: 'grid',
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
        cellPadding: 6,
      },
      bodyStyles: {
        textColor: [30, 41, 59],
        fontSize: 9,
        cellPadding: 5,
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        2: { halign: 'center' },
        3: { halign: 'right' },
        4: { halign: 'center' },
        5: { fontStyle: 'bold', halign: 'right' },
      },
    });

    // ── TOTAL BOX ──
    const finalY = doc.lastAutoTable.finalY + 8;
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(pageW - 90, finalY, 78, 28, 3, 3, 'F');
    doc.setTextColor(148, 163, 184);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('MONTANT TOTAL TTC', pageW - 51, finalY + 10, { align: 'center' });
    doc.setTextColor(99, 102, 241);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(`${f.total_ttc || f.total || 0} MAD`, pageW - 51, finalY + 22, { align: 'center' });

    // ── SIGNATURE ──
    const signatureImage = f.signature_client || f.signature || f.signatureData;
    if (signatureImage) {
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('Signature du client :', 15, finalY + 15);
      try { doc.addImage(signatureImage, 'PNG', 15, finalY + 18, 55, 22); } catch (e) {}
    }

    // ── FOOTER ──
    doc.setFillColor(15, 23, 42);
    doc.rect(0, pageH - 28, pageW, 28, 'F');

    // Ligne accent
    doc.setFillColor(99, 102, 241);
    doc.rect(0, pageH - 28, pageW, 1.5, 'F');

    // Colonne gauche
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('TechMaroc Solutions SARL', 15, pageH - 20);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text('ICE: 002345678000045  |  IF: 12345678  |  RC: 54321', 15, pageH - 13);
    doc.text('Casablanca, Maroc — Tél: +212 5 22 45 67 89', 15, pageH - 7);

    // Colonne droite
    doc.setFontSize(7);
    doc.text('contact@techmaroc.ma', pageW - 15, pageH - 20, { align: 'right' });
    doc.text('www.techmaroc.ma', pageW - 15, pageH - 13, { align: 'right' });
    doc.text('Document généré par FacturePro © 2026', pageW - 15, pageH - 7, { align: 'right' });

    doc.save(`Facture_${f.numero || 'export'}.pdf`);
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
      <CircularProgress />
    </Box>
  );

  return (
    <Box sx={{ p: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" fontWeight={700}>Historique & Gestion</Typography>
        <TextField
          variant="outlined"
          size="small"
          placeholder="Rechercher un client ou N°..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: 'gray', mr: 1 }} />,
          }}
          sx={{ width: 300, bgcolor: 'white', borderRadius: 1 }}
        />
      </Stack>

      <Paper sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              <TableCell>N° Facture</TableCell>
              <TableCell>Client</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Montant</TableCell>
              <TableCell>Statut</TableCell>
              {isAdmin && <TableCell align="center">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {facturesFiltrees.map((f) => (
              <TableRow key={f.id} hover>
                <TableCell>{f.numero || 'N/A'}</TableCell>
                <TableCell>{f.client_id || f.client || "Inconnu"}</TableCell>
                <TableCell>
                  {f.date_creation
                    ? new Date(f.date_creation).toLocaleDateString('fr-FR')
                    : (f.date || '---')}
                </TableCell>
                <TableCell>{f.total_ttc || f.total || 0} MAD</TableCell>
                <TableCell>
                  <Chip
                    label={f.statut || "En attente"}
                    color={f.statut === 'Validée' || f.statut === 'Payée' ? 'success' : 'warning'}
                    size="small"
                  />
                </TableCell>
                {isAdmin && (
                  <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center">
                      <Button variant="contained" color="success" size="small"
                        onClick={() => handleAction(f.id, 'Validée')}
                        startIcon={<CheckIcon />}>
                        Valider
                      </Button>
                      <Button variant="outlined" color="error" size="small"
                        onClick={() => handleAction(f.id, 'Annulée')}
                        startIcon={<CloseIcon />}>
                        Annuler
                      </Button>
                      <IconButton color="error" onClick={() => downloadPDF(f)}>
                        <PictureAsPdfIcon />
                      </IconButton>
                    </Stack>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default InvoiceList;