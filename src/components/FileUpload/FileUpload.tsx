import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  LinearProgress,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  CloudUpload,
  Description,
  Image,
  PictureAsPdf,
  Delete,
  CheckCircle,
  Error,
  Refresh,
  Visibility
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { uploadApi } from '../../services/api';
import { UploadedFile } from '../../types';

export const FileUpload: React.FC = () => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    setError(null);

    for (const file of acceptedFiles) {
      try {
        const uploadedFile = await uploadApi.uploadFile(file);
        setFiles(prev => [uploadedFile, ...prev]);
        
        pollUploadStatus(uploadedFile.id);
      } catch (err) {
        setError(`Failed to upload ${file.name}`);
        console.error('Upload error:', err);
      }
    }
    
    setUploading(false);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/csv': ['.csv'],
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    multiple: true
  });

  const pollUploadStatus = async (fileId: string) => {
    const checkStatus = async () => {
      try {
        const updatedFile = await uploadApi.getUploadStatus(fileId);
        setFiles(prev => prev.map(f => f.id === fileId ? updatedFile : f));
        
        if (updatedFile.status === 'processing') {
          setTimeout(checkStatus, 2000);
        }
      } catch (err) {
        console.error('Error checking upload status:', err);
      }
    };
    
    checkStatus();
  };

  const handleDelete = async (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleProcess = async (fileId: string) => {
    try {
      await uploadApi.processFile(fileId);
      const updatedFile = await uploadApi.getUploadStatus(fileId);
      setFiles(prev => prev.map(f => f.id === fileId ? updatedFile : f));
    } catch (err) {
      setError('Failed to process file');
      console.error('Process error:', err);
    }
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return <PictureAsPdf />;
    if (type.includes('image')) return <Image />;
    return <Description />;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'failed': return 'error';
      case 'processing': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Upload Financial Documents
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper
        {...getRootProps()}
        sx={{
          p: 4,
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          bgcolor: isDragActive ? 'action.hover' : 'background.paper',
          cursor: 'pointer',
          textAlign: 'center',
          mb: 3,
          transition: 'all 0.2s ease'
        }}
      >
        <input {...getInputProps()} />
        <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          {isDragActive ? 'Drop files here' : 'Upload Financial Documents'}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Supported formats: PDF, CSV, Excel, Images (PNG, JPG)
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          Bank statements, credit card bills, receipts, and transaction exports
        </Typography>
        {uploading && <LinearProgress sx={{ mt: 2 }} />}
      </Paper>

      {files.length > 0 && (
        <Paper sx={{ mt: 3 }}>
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6">Uploaded Files</Typography>
          </Box>
          <List>
            {files.map((file) => (
              <ListItem key={file.id} divider>
                <ListItemIcon>
                  {getFileIcon(file.type)}
                </ListItemIcon>
                <ListItemText
                  primary={file.name}
                  secondary={
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        {(file.size / 1024).toFixed(1)} KB • {file.uploadDate}
                      </Typography>
                      {file.extractedTransactions && (
                        <Typography variant="body2" color="primary">
                          {file.extractedTransactions.length} transactions extracted
                        </Typography>
                      )}
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Chip 
                      label={file.status} 
                      size="small" 
                      color={getStatusColor(file.status) as any}
                      icon={file.status === 'completed' ? <CheckCircle /> : 
                            file.status === 'failed' ? <Error /> : undefined}
                    />
                    {file.status === 'completed' && (
                      <IconButton 
                        size="small" 
                        onClick={() => setPreviewFile(file)}
                        title="View extracted data"
                      >
                        <Visibility />
                      </IconButton>
                    )}
                    {file.status === 'failed' && (
                      <IconButton 
                        size="small" 
                        onClick={() => handleProcess(file.id)}
                        title="Retry processing"
                      >
                        <Refresh />
                      </IconButton>
                    )}
                    <IconButton 
                      size="small" 
                      onClick={() => handleDelete(file.id)}
                      title="Delete file"
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      <Dialog 
        open={!!previewFile} 
        onClose={() => setPreviewFile(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Extracted Transactions: {previewFile?.name}
        </DialogTitle>
        <DialogContent>
          {previewFile?.extractedTransactions && (
            <List>
              {previewFile.extractedTransactions.map((transaction, index) => (
                <ListItem key={index} divider>
                  <ListItemText
                    primary={transaction.description}
                    secondary={`${transaction.date} • ${transaction.category}`}
                  />
                  <Typography 
                    variant="body1" 
                    color={transaction.type === 'income' ? 'success.main' : 'error.main'}
                  >
                    {transaction.type === 'expense' ? '-' : '+'}${Math.abs(transaction.amount)}
                  </Typography>
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewFile(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};