import React, { useState, useEffect } from 'react';
import { Grid, Paper, Typography, Box, Table, TableBody, TableCell, TableHead, TableRow, Chip, CircularProgress } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import DescriptionIcon from '@mui/icons-material/Description';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import { firebaseService } from '../services/firebaseService';

const Dashboard = () => {
  const [data, setData] = useState({ totalRev: 0, count: 0, pending: 0, list: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    firebaseService.getFactures().then(res => {
      const factures = res ? Object.values(res) : [];
      const totalRev = factures.reduce((acc, f) => acc + parseFloat(f.total || 0), 0);
      const pending = factures.filter(f => f.statut === 'En attente').length;
      
      setData({
        totalRev: totalRev.toLocaleString(),
        count: factures.length,
        pending: pending,
        list: factures.reverse().slice(0, 5) // Les 5 dernières
      });
      setLoading(false);
    });
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" sx={{ mb: 4 }}>Tableau de bord</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 3, borderRadius: 4, textAlign: 'center' }}>
            <TrendingUpIcon color="primary" sx={{ fontSize: 40 }} />
            <Typography variant="h6">Chiffre d'Affaires</Typography>
            <Typography variant="h4" fontWeight={700}>{data.totalRev} MAD</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 3, borderRadius: 4, textAlign: 'center' }}>
            <DescriptionIcon color="success" sx={{ fontSize: 40 }} />
            <Typography variant="h6">Total Factures</Typography>
            <Typography variant="h4" fontWeight={700}>{data.count}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 3, borderRadius: 4, textAlign: 'center' }}>
            <PendingActionsIcon color="warning" sx={{ fontSize: 40 }} />
            <Typography variant="h6">En Attente</Typography>
            <Typography variant="h4" fontWeight={700}>{data.pending}</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Activités Récentes</Typography>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                  <TableCell>Client</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Montant</TableCell>
                  <TableCell>Statut</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.list.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell fontWeight={600}>{row.client}</TableCell>
                    <TableCell>{row.date}</TableCell>
                    <TableCell>{row.total} MAD</TableCell>
                    <TableCell>
                      <Chip label={row.statut} color={row.statut === 'Validée' ? 'success' : 'warning'} size="small" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;