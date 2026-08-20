import React, { useState } from "react";
import PropTypes from "prop-types";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import { alpha, styled } from "@mui/material/styles";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
// import Tabs from "@mui/material/Tabs";
// import Tab from "@mui/material/Tab";
import IconButton from "@mui/material/IconButton";
import TuneIcon from "@mui/icons-material/Tune";
import CloseIcon from "@mui/icons-material/Close";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import EditIcon from "@mui/icons-material/Edit";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { useParamsBot } from "@/contexts/ParamsBotContext";
import ListDragItemParam from "./ListDragItemParam";
import PreviewItem from "./PreviewItem";
import { useSnackbar } from "notistack";

// Estilos personalizados
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  margin: theme.spacing(1),
  cursor: "pointer",
  transition: "all 0.3s ease",
  "&:hover": {
    backgroundColor: theme.palette.action.hover,
    transform: "scale(1.02)",
    boxShadow: theme.shadows[4],
  },
}));

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialogContent-root": {
    padding: theme.spacing(3),
  },
  "& .MuiDialogActions-root": {
    padding: theme.spacing(2),
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiInputBase-root": {
    color: theme.palette.text.primary,
  },
  "& .MuiInput-underline:before": {
    content: '""',
    borderBottom: "none !important",
  },
  "& .MuiInput-underline:hover:before": {
    borderBottom: "none !important",
  },
  "& .MuiInput-underline:after": {
    borderBottom: "none !important",
  },
  "& .Mui-focused": {
    boxShadow: "none",
  },
}));

function BootstrapDialogTitle(props) {
  const { children, onClose, ...other } = props;

  return (
    <DialogTitle
      sx={{
        m: 0,
        p: 2,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
      {...other}
    >
      <Typography variant="h6" sx={{ flexGrow: 1 }}>
        {children}
      </Typography>
      {onClose ? (
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      ) : null}
    </DialogTitle>
  );
}

BootstrapDialogTitle.propTypes = {
  children: PropTypes.node,
  onClose: PropTypes.func.isRequired,
};

export default function ItemParam({ message, name, idxItem }) {
  const { updateItemParamBot, token, updKeyWFlow, updState } = useParamsBot();
  const { enqueueSnackbar } = useSnackbar();
  const [messageParam, setMessage] = useState(message.data_param);
  const [itemMessage, setItemMessage] = useState(message);
  const [open, setOpen] = useState(false);
  const [draftDetailRequest, setDraftDetailRequest] = useState({
    idparamdet: message.idparamdet,
    data_param: message.data_param,
    order_param: message.order_param,
  });
  const [draftFlowRequest, setDraftFlowRequest] = useState(
    message.idparam ? { idparam: message.idparam, cnf_kw_flow: message.cnf_kw_flow || "" } : null,
  );
  // const [tab, setTab] = useState(0);
  // const handleChangeTab = (e, newValue) => setTab(newValue);

  // let mess = arrPartsStr.length ? arrPartsStr.join(" ") : message.data_param
  const handleClickOpen = () => {
    updKeyWFlow("");
    updState({ partParam: [] });
    setMessage(message.data_param);
    setItemMessage(message);
    setDraftDetailRequest({
      idparamdet: message.idparamdet,
      data_param: message.data_param,
      order_param: message.order_param,
    });
    setDraftFlowRequest(
      message.idparam ? { idparam: message.idparam, cnf_kw_flow: message.cnf_kw_flow || "" } : null,
    );
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSave = async () => {
    if (token) {
      if (draftFlowRequest?.idparam) {
        updateItemParamBot(draftFlowRequest);
      }
      if (draftDetailRequest?.idparamdet) {
        updateItemParamBot(draftDetailRequest);
      }
      setOpen(false);
    } else {
      enqueueSnackbar("Sesión no disponible. Actualiza la página e intenta de nuevo.", {
        variant: "warning",
      });
    }
  };

  const handleChangeText = (e) => {
    const value = e.target.value;
    setMessage(value);
    const updatedItem = { ...message, data_param: value };
    delete updatedItem.idparam;
    setItemMessage(updatedItem);
    setDraftDetailRequest({
      idparamdet: message.idparamdet,
      data_param: value,
      order_param: message.order_param,
    });
  };

  // Truncar mensaje para vista previa
  const truncateMessage = (text, maxLength = 50) =>
    text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;

  const hasKeyword = messageParam?.includes("%s"); //Para cambiar el color del recuadro si contiene palabra clave

  return (
    <>
      <Grid item xs={12} sm={6} md={4}>
        <StyledPaper
          elevation={2}
          onClick={handleClickOpen}
          sx={(theme) => ({
            backgroundColor: hasKeyword
              ? alpha(theme.palette.success.main, 0.14)
              : theme.palette.background.paper,
            border: `1px solid ${hasKeyword ? alpha(theme.palette.success.main, 0.3) : theme.palette.divider}`,
            transition: "all 0.2s ease",
            cursor: "pointer",
            "&:hover": {
              boxShadow: 4,
            },
          })}
        >
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center">
              <Typography variant="subtitle2" color="textSecondary" sx={{ mr: 2 }}>
                ({idxItem + 1})
              </Typography>
              <Typography variant="body1">{truncateMessage(messageParam)}</Typography>
            </Box>
            <EditIcon color="action" sx={{ opacity: 0.6 }} />
          </Box>
        </StyledPaper>
      </Grid>

      <BootstrapDialog
        open={open}
        onClose={handleClose}
        aria-labelledby="customized-dialog-title"
        fullWidth
        maxWidth="md"
      >
        <BootstrapDialogTitle
          onClose={handleClose}
        >{`Editar Mensaje ${idxItem + 1} - ${name}`}</BootstrapDialogTitle>
        {/* TABS 
        <Tabs
          value={tab}
          onChange={handleChangeTab}
          indicatorColor="primary"
          textColor="primary"
          sx={{ mb: 2 }}
        >
          <Tab label="M1" />
          <Tab label="M2" />
        </Tabs>*/}
        <DialogContent dividers>
          <Grid container spacing={2}>
            {/* Box izquierdo - Editor */}
            <Grid item xs={12} md={6}>
              <Box sx={{ width: "100%" }}>
                {messageParam.includes("%s") ? (
                  <ListDragItemParam
                    itemMessage={itemMessage}
                    name={name}
                    messageParam={messageParam}
                    updMessage={setMessage}
                    onDetailRequestChange={setDraftDetailRequest}
                    onFlowRequestChange={setDraftFlowRequest}
                  />
                ) : (
                  <>
                    <Typography
                      variant="h6"
                      gutterBottom
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        mb: 2,
                      }}
                    >
                      <TuneIcon sx={{ mr: 1, color: "text.secondary" }} />
                      Configura tu mensaje
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                      Escribe un mensaje. Haz clic para editar.
                    </Typography>

                    <Box
                      sx={(theme) => ({
                        background: alpha(theme.palette.success.main, 0.08),
                        borderRadius: 2,
                        padding: 2,
                        display: "flex",
                        alignItems: "center",
                        position: "relative",
                      })}
                    >
                      <StyledTextField
                        key={`${itemMessage.idparamdet}-${name}`}
                        name={`${itemMessage.idparamdet}-${name}`}
                        type="text"
                        variant="standard"
                        fullWidth
                        multiline
                        rows={4}
                        onChange={handleChangeText}
                        value={messageParam}
                        placeholder="Escribe tu mensaje aquí..."
                        sx={{ mt: 2 }}
                      />
                      <WhatsAppIcon sx={{ color: "success.main", fontSize: 30, marginLeft: 2 }} />
                    </Box>
                  </>
                )}
              </Box>
            </Grid>
            {/* Box derecho - Vista previa de WhatsApp */}
            <Grid item xs={12} md={6}>
              <PreviewItem itemMessage={itemMessage} name={name} messageParam={messageParam} />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleSave} variant="contained" color="primary">
            Guardar Cambios
          </Button>
        </DialogActions>
      </BootstrapDialog>
    </>
  );
}

ItemParam.propTypes = {
  message: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  idxItem: PropTypes.number.isRequired,
};
