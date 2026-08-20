import React, { useEffect } from "react";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { alpha } from "@mui/material/styles";
import { Box, Typography } from "@mui/material";
import { useParamsBot } from "@/contexts/ParamsBotContext";

export default function PreviewItem({ itemMessage, name, messageParam }) {
  const { KeyWFlow, OBJ_KW_FLOW_PARAM, state, arrPartsStr } = useParamsBot();
  useEffect(() => {
    if (!KeyWFlow || !itemMessage) {
      return;
    }
  }, [KeyWFlow, itemMessage, OBJ_KW_FLOW_PARAM, state, arrPartsStr]);

  return (
    <Box
      sx={{
        background: "background.elevated",
        borderRadius: 2,
        border: (theme) => `1px solid ${theme.palette.divider}`,
        overflow: "hidden",
        width: "100%",
      }}
    >
      <Box
        sx={{
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.success.dark}, ${theme.palette.success.main})`,
          color: "white",
          p: 1.5,
          display: "flex",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.25)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mr: 1.5,
          }}
        >
          <WhatsAppIcon sx={{ color: "white" }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>WhatsBotSm</Typography>
          <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.78)" }}>En línea</Typography>
        </Box>
      </Box>

      {/* Mensajes */}
      <Box sx={{ padding: 2, minHeight: 160 }}>
        {/* Mensaje del usuario si hay palabra clave 
                {KeyWFlow && (
                    <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
                        <Box
                            sx={{
                                maxWidth: "70%",
                                bgcolor: "#DCF8C6",
                                p: 1.5,
                                borderRadius: "12px 12px 0px 12px",
                                fontSize: 13,
                            }}
                        >
                            {KeyWFlow.map((e, i) => <><strong key={"kwf" + i}>{e}</strong>   </>)}
                        </Box>
                    </Box>
                )}

                Mensaje del bot */}
        <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
          <Box
            sx={{
              maxWidth: "75%",
              bgcolor: "background.paper",
              p: 1.5,
              borderRadius: "12px 12px 12px 0px",
              fontSize: 13,
              border: (theme) => `1px solid ${theme.palette.divider}`,
              boxShadow: (theme) => theme.shadows[1],
              color: "text.primary",
              backgroundImage: (theme) =>
                `linear-gradient(180deg, ${alpha(theme.palette.background.paper, 0.96)}, ${alpha(theme.palette.background.paper, 0.92)})`,
            }}
          >
            {state.partParam.length > 0
              ? state.partParam
                  .map((item, index) =>
                    item.kw ? (
                      <strong key={index}>{arrPartsStr[index]}</strong>
                    ) : (
                      arrPartsStr[index]
                    ),
                  )
                  .reduce((prev, curr) => [prev, " ", curr])
              : messageParam}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
