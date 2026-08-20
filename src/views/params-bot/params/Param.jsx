import React, { useEffect, useState } from "react";
import Grid from "@mui/material/Grid";
import DashboardCard from "@/components/shared/DashboardCard";
import { useParamsBot } from "@/contexts/ParamsBotContext";
import ItemParam from "./ItemParam";
import { Switch } from "@mui/material";
import { useSnackbar } from "notistack";

const Param = ({ item, name, description, indexParam }) => {
  const { token, updateParamBotStatus } = useParamsBot();
  const { enqueueSnackbar } = useSnackbar();
  const [isParamActive, setIsParamActive] = useState(item.status_param == "activo");
  const [loading, setLoading] = useState(false);

  const mensajes = Array.isArray(item?.msg) ? item.msg : [];
  const opciones = Array.isArray(item?.opt) ? item.opt : [];
  const Respuestas = [...mensajes, ...opciones];
  const baseFlow = item?.msg?.[0] || item?.opt?.[0];

  const handleChangeParamStatus = async () => {
    if (token && baseFlow?.name_flow) {
      let ParamRequestUpd = {
        name_flow: baseFlow.name_flow,
        status: isParamActive ? "inactivo" : "activo",
      };
      await updateParamBotStatus(ParamRequestUpd);
      setIsParamActive((prev) => !prev);
    } else {
      enqueueSnackbar("Sesión no disponible. Actualiza la página e intenta de nuevo.", {
        variant: "warning",
      });
    }
  };
  return (
    <>
      <DashboardCard
        title={name}
        subtitle={description}
        key={`${indexParam}-card-item`}
        action={
          <Switch
            checked={isParamActive}
            onChange={handleChangeParamStatus}
            color="primary"
            size="medium"
          />
        }
      >
        <Grid container spacing={{ xs: 1, md: 1 }} columns={{ xs: 4, sm: 8, md: 12 }}>
          {Respuestas.map((message, index) => (
            <ItemParam message={message} name={name} idxItem={index} key={index} />
          ))}
        </Grid>
      </DashboardCard>
    </>
  );
};

export default Param;
