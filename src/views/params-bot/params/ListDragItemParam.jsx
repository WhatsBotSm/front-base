import React, { useEffect, useState } from "react";
import { alpha, styled } from "@mui/material/styles";
import { TextField, Box, Typography, IconButton } from "@mui/material";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import TuneIcon from "@mui/icons-material/Tune";
import DragHandleIcon from "@mui/icons-material/DragHandle";

import { useParamsBot } from "@/contexts/ParamsBotContext";
import { reorder, getStrKWFlowByObj } from "@/utils/paramBot";

//Tooeltip para instrucciones:
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import Tooltip from "@mui/material/Tooltip";
import Collapse from "@mui/material/Collapse";

const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiInputBase-root": {
    color: theme.palette.text.primary,
    backgroundColor: theme.palette.background.paper,
    borderRadius: theme.shape.borderRadius,
  },
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: theme.palette.divider,
  },
  "& .MuiInput-underline:before": {
    borderBottom: "none !important",
  },
  "& .MuiInput-underline:hover:before": {
    borderBottom: "none !important",
  },
  "& .MuiInput-underline:after": {
    borderBottom: "none !important",
  },
}));

const TooltipContent = styled(Box)(({ theme, isKeyword }) => ({
  marginTop: theme.spacing(1),
  padding: theme.spacing(1.5),
  borderRadius: theme.shape.borderRadius,
  fontSize: "0.78rem",
  backgroundColor: isKeyword
    ? alpha(theme.palette.info.main, 0.08)
    : theme.palette.background.paper,
  borderLeft: isKeyword
    ? `4px solid ${theme.palette.info.main}`
    : `4px solid ${theme.palette.divider}`,
  color: theme.palette.text.secondary,
}));

const InfoLink = styled("a")(({ theme }) => ({
  color: theme.palette.info.main,
  textDecoration: "none",
  "&:hover": {
    textDecoration: "underline",
  },
}));

const buildMessageFromParts = (parts) =>
  parts
    .map((part) => {
      if (part.kw) return "*%s*";
      if (part.isPlaceholder) return "";
      return part.content;
    })
    .join(" ");

export default function ListDragItemParam({
  itemMessage,
  name,
  messageParam,
  updMessage,
  onDetailRequestChange,
  onFlowRequestChange,
}) {
  const {
    ParamsBot,
    updParamsBot,
    processMessageForEditor,
    KeyWFlow,
    OBJ_KW_FLOW_PARAM,
    state,
    arrPartsStr,
    updKeyWFlow,
    updState,
    updArrPartsStr,
  } = useParamsBot();

  const [openInfo, setOpenInfo] = useState(null); //para mostrar instrucciones

  useEffect(() => {
    if (arrPartsStr.length && ParamsBot) {
      return;
    }
  }, [KeyWFlow, OBJ_KW_FLOW_PARAM, state, arrPartsStr]);
  useEffect(() => {
    if (messageParam && ParamsBot) {
      processMessageForEditor(messageParam, itemMessage.dt_cnf_kw_flow);
    }
  }, [ParamsBot]);

  const onDragEnd = (result) => {
    if (!result.destination) {
      return;
    }

    const items = reorder(state.partParam, result.source.index, result.destination.index);

    updState({
      partParam: items,
    });

    const arrPartsTmp = items.map((e) => e.content);
    const nextMessage = buildMessageFromParts(items);

    updArrPartsStr(arrPartsTmp);
    updMessage(nextMessage);
    onDetailRequestChange?.({
      idparamdet: itemMessage.idparamdet,
      data_param: nextMessage,
      order_param: itemMessage.order_param,
    });
  };

  const handleChangeText = (e) => {
    let value = e.target.value;
    let arr = e.target.id.split("-");
    let it = {
      idx: arr[0],
      flag: arr[1],
      id_param_det: arr[2],
    };
    // console.log("handleChangeText",itemMessage)
    let tmp_partParam = [...state.partParam];
    if (it.flag === "true") {
      value = value.split(",").map((item) => item);
      updKeyWFlow(value);
      let obj_kw_flow = { ...OBJ_KW_FLOW_PARAM.obj_kw_flow_param };
      obj_kw_flow[OBJ_KW_FLOW_PARAM.NameActionFlow] = value;
      let strKWFlow = getStrKWFlowByObj(obj_kw_flow);
      onFlowRequestChange?.({
        idparam: OBJ_KW_FLOW_PARAM.idparam,
        cnf_kw_flow: strKWFlow,
      });

      let param = { ...ParamsBot[OBJ_KW_FLOW_PARAM.name_flow] };
      param = param?.opt ? param.opt[0] : param?.msg[0];
      param.cnf_kw_flow = strKWFlow;

      let tmpParam = { ...ParamsBot[OBJ_KW_FLOW_PARAM.name_flow] };
      if (tmpParam?.opt) {
        tmpParam.opt = [param];
      }
      if (tmpParam?.msg) {
        tmpParam.msg = [param];
      }
      // console.log("handleChangeText - flag === true", tmpParam)
      updParamsBot(param.name_flow, tmpParam);
      tmp_partParam[parseInt(it.idx, 10)].content = value.join(",");
    } else {
      const idx = parseInt(it.idx, 10);
      if (value === "" && !tmp_partParam[idx].kw) {
        tmp_partParam[idx].content = "";
        tmp_partParam[idx].isPlaceholder = true;
      } else if (value !== "[vacío]") {
        tmp_partParam[idx].isPlaceholder = false;
      }
      tmp_partParam[idx].content = value;
      updState({ partParam: tmp_partParam });
      const arrStrTemp = buildMessageFromParts(tmp_partParam);
      updMessage(arrStrTemp);
      onDetailRequestChange?.({
        idparamdet: itemMessage.idparamdet,
        data_param: arrStrTemp,
        order_param: itemMessage.order_param,
      });
    }
    updState({
      partParam: tmp_partParam,
    });
    let arrPartsTmp = tmp_partParam.map((e) => e.content);
    updArrPartsStr(arrPartsTmp);
  };

  return (
    <Box sx={{ padding: 2 }}>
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
        Arrastra para reordenar elementos. Haz clic para editar.
      </Typography>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="droppable">
          {(provided, snapshot) => (
            <Box
              ref={provided.innerRef}
              sx={(theme) => ({
                background: snapshot.isDraggingOver
                  ? alpha(theme.palette.primary.main, 0.06)
                  : "transparent",
                padding: 1,
                borderRadius: 2,
                transition: "background 0.3s",
              })}
              {...provided.droppableProps}
            >
              {state.partParam.length === 0 && (
                <Box
                  sx={(theme) => ({
                    p: 3,
                    textAlign: "center",
                    color: theme.palette.text.secondary,
                    border: `1px dashed ${theme.palette.divider}`,
                    borderRadius: 2,
                    backgroundColor: theme.palette.background.elevated,
                  })}
                >
                  <Typography variant="body2">
                    No hay partes configuradas para este mensaje.
                  </Typography>
                </Box>
              )}
              {state.partParam.map((item, index) => (
                <Draggable key={index} draggableId={String(index)} index={index}>
                  {(provided) => (
                    <Box
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        mb: 2,
                        p: 1,
                        border: "none",
                        borderRadius: 2,
                        backgroundColor: "transparent",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <IconButton {...provided.dragHandleProps} sx={{ mr: 2 }}>
                          <DragHandleIcon />
                        </IconButton>

                        {/* ICONO PARA EL TOOLTIP DESPLEGABLE */}
                        <Tooltip title="Ver instrucciones" arrow>
                          <IconButton
                            onClick={() => setOpenInfo(openInfo === index ? null : index)}
                            sx={{
                              mr: 1,
                              color: "text.secondary",
                              backgroundColor: "action.hover",
                              "&:hover": { backgroundColor: "action.selected" },
                            }}
                          >
                            <HelpOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <StyledTextField
                          fullWidth
                          variant="outlined"
                          label={item.title}
                          type="text"
                          id={`${index}-${item.kw}-${itemMessage.idparamdet}`}
                          key={`${item.idparamdet}-${name}`}
                          name={`${item.idparamdet}-${name}`}
                          value={item.kw ? KeyWFlow : item.content}
                          onChange={handleChangeText}
                          placeholder="Escribe tu mensaje aquí..."
                        />
                      </Box>

                      {/*TOOLTIP PARA INSTRUCCIONES*/}
                      <Collapse in={openInfo === index}>
                        <TooltipContent isKeyword={item.kw}>
                          {item.kw ? (
                            <>
                              -Escribe una o más palabras clave (separadas por comas) para activar
                              este mensaje.
                              <br />
                              -El chatbot usará todas, pero solo la primera aparecerá en la vista
                              previa y en WhatsApp.
                              <br />
                              <InfoLink href="https://guia.whatsbotsm.com/">
                                Más información
                              </InfoLink>
                            </>
                          ) : (
                            <>
                              Aquí escribes la respuesta que enviará el bot, puedes usar emojis y
                              saltos de línea agregando \n.
                            </>
                          )}
                        </TooltipContent>
                      </Collapse>
                    </Box>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </Box>
          )}
        </Droppable>
      </DragDropContext>
    </Box>
  );
}
