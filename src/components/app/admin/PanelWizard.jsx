// import React, { useState, useEffect, useMemo } from 'react';
// import {
//   Box,
//   Stepper,
//   Step,
//   StepLabel,
//   Button,
//   Typography,
//   TextField,
//   Paper,
//   Grid,
//   useTheme,
//   useMediaQuery,
//   Stack,
// } from '@mui/material';
// import { styled } from '@mui/system';

// import Editar from './editar.jsx';
// import EditarDetalleModulos from './PanelEditarDetalleModulos.jsx';
// import EditarModulo from './PanelEditarModulo.jsx';
// import EditarPerfiles from './PanelEditarPerfiles.jsx';
// // import EditarPermisos from './PanelEditarPermisos.jsx';
// import EditarUsuarios from './PanelEditarUsuarios.jsx';
// import RegistroDetalleModulos from './PanelRegistroDetalleModulo.jsx';
// import RegistroModulo from './PanelRegistroModulo.jsx';
// import PanelRegistroPerfiles from './wizardPerfil/PanelRegistroPerfiles.jsx';
// import RegistroPermisos from './PanelRegistroPermisos.jsx';
// import PanelRegistroUsuario from './PanelRegistroUsuario.jsx';
// import VistaDetalleModulos from './VistaDetalleModulos.jsx';
// import VistaModulos from './vistaModulos.jsx';
// import VistaPerfiles from './VistaPerfiles.jsx';
// import VistaUsuarios from './VistaUsuarios.jsx';

// const steps = ['Usuarios', 'Perfiles', 'Modulos', 'Detalles', 'Permisos'];

// const StyledPaper = styled(Paper)(({ theme }) => ({
//   padding: theme.spacing(3),
//   margin: theme.spacing(2, 0),
// }));

// export default function VistaWizard({ pasos }) {
//   const [activeStep, setActiveStep] = useState(0);
//   const [response, setResponse] = useState('');

//   const [selectedOption, setSelectedOption] = useState('crear');

//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('md'));

//   const handleNext = () => {
//     setActiveStep((prevActiveStep) => prevActiveStep + 1);
//   };

//   const handleBack = () => {
//     setActiveStep((prevActiveStep) => prevActiveStep - 1);
//   };

//   const handleSendRequest = () => {
//     // Simulación de llamada a API
//     setTimeout(() => {
//       setResponse(JSON.stringify({
//         codigo: "000",
//         mensaje: "Consulta de configuración",
//         resultado: {
//           identificador_usuario: 1,
//           phone: "5215611288058",
//           tokenStr: "ey3hbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
//         }
//       }, null, 2));
//     }, 1000);
//   };

//   const handleSelectOption = (option) => {
//     setSelectedOption(option);
//     if (option === 'crear') {
//       formik.setFieldValue('id_paquete', 0);
//     } else if (option === 'elegir') {
//       formik.setFieldValue('id_producto', 0);
//     }
//   };

//   const getStepContent = (step) => {
//     switch (step) {
//       case 0:
//         return (
//           <Box>
//           <Stack k direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 3, sm: 2 }}>
//                 <Button
//                   sx={{ width: 180 }}
//                   variant={selectedOption === 'crear' ? 'contained' : 'outlined'}
//                   onClick={() => handleSelectOption('crear')}
//                 >
//                   Crear usuario
//                 </Button>
//                 <Button
//                   sx={{ width: 180 }}
//                   variant={selectedOption === 'elegir' ? 'contained' : 'outlined'}
//                   onClick={() => handleSelectOption('elegir')}
//                 >
//                   Elegir usuario
//                 </Button>
//           </Stack>

//           <Stack >
//              <PanelRegistroUsuario />
//           </Stack>
//           </Box>
//         );
//       case 1:
//         return (
//           <Box>
//             <Stack k direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 3, sm: 2 }}>
//                 <Button
//                   sx={{ width: 180 }}
//                   variant={selectedOption === 'elige' ? 'contained' : 'outlined'}
//                   onClick={() => handleSelectOption('crear')}
//                 >
//                   Crea un perfil
//                 </Button>
//                 <Button
//                   sx={{ width: 180 }}
//                   variant={selectedOption === 'actualizar' ? 'contained' : 'outlined'}
//                   onClick={() => handleSelectOption('elegir')}
//                 >
//                   Actualiza el perfil
//                 </Button>
//           </Stack>
//           <Stack>
//             <PanelRegistroPerfiles />
//           </Stack>

//           </Box>
//         );
//       case 2:
//         return (
//           <Box>
//             <RegistroModulo />
//           </Box>
//         );
//       case 3:
//         return (
//           <Box>
//             <RegistroDetalleModulos />
//           </Box>
//         );
//       case 4:
//         return (
//           <Box>
//             <RegistroPermisos />
//           </Box>
//         );
//       default:
//         return 'Unknown step';
//     }
//   };

//   return (
//     <Box sx={{ width: '100%', maxWidth: 1200, margin: 'auto' }}>
//       <Typography variant="h4" align="center" gutterBottom>
//         Asigna permisos a un usuario
//       </Typography>
//       <Grid container spacing={2}>
//         {/* Stepper */}
//         <Grid item xs={12} sm={12} md={3}>
//           <StyledPaper>
//             <Stepper
//               activeStep={activeStep}
//               orientation={isMobile ? 'horizontal' : 'vertical'}
//             >
//               {steps.map((label) => (
//                 <Step key={label}>
//                   <StepLabel>{label}</StepLabel>
//                 </Step>
//               ))}
//             </Stepper>
//           </StyledPaper>
//         </Grid>
//         {/* Content */}
//         <Grid item xs={12} sm={12} md={9}>
//           <StyledPaper>
//             {getStepContent(activeStep)}
//             <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
//               <Button
//                 disabled={activeStep === 0}
//                 onClick={handleBack}
//               >
//                 Atras
//               </Button>
//               <Button
//                 variant="contained"
//                 color="primary"
//                 onClick={activeStep === steps.length - 1 ? handleSendRequest : handleNext}
//               >
//                 {activeStep === steps.length - 1 ? 'Guardar datos' : 'Siguiante'}
//               </Button>
//             </Box>
//           </StyledPaper>
//           {response && (
//             <StyledPaper>
//               <Typography variant="h6">Response:</Typography>
//               <TextField
//                 fullWidth
//                 multiline
//                 rows={10}
//                 value={response}
//                 InputProps={{ readOnly: true }}
//               />
//             </StyledPaper>
//           )}
//         </Grid>
//       </Grid>
//     </Box>
//   );
// }
