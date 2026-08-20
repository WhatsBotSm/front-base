import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Box,
  IconButton,
  Checkbox,
} from "@mui/material";
import { alpha, styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
import dayjs from "dayjs";

function formatFirestoreTimestamp(timestamp) {
  const date = new Date(timestamp.seconds * 1000 + timestamp.nanoseconds / 1000000);
  return dayjs(date).format("YYYY-MM-DD");
}

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.primary.main, 0.28)
        : theme.palette.primary.dark,
    color: theme.palette.common.white,
    fontWeight: 700,
    letterSpacing: 0.4,
    borderBottom: `1px solid ${alpha(theme.palette.common.white, 0.08)}`,
  },
  [`&.${tableCellClasses.body}`]: {
    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.75)}`,
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.background.paper, 0.12)
        : alpha(theme.palette.background.paper, 0.98),
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.common.white, 0.03)
        : alpha(theme.palette.primary.main, 0.04),
  },
  "&:last-child td, &:last-child th": {
    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
  },
  transition: "background-color 160ms ease",
  "&:hover": {
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.primary.main, 0.1)
        : alpha(theme.palette.primary.main, 0.06),
  },
}));

const DetailShell = styled(Box)(({ theme }) => ({
  overflow: "hidden",
  border: `1px solid ${alpha(theme.palette.divider, theme.palette.mode === "dark" ? 0.7 : 0.8)}`,
  borderRadius: 18,
  backgroundColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.background.paper, 0.9)
      : alpha(theme.palette.background.paper, 0.98),
  boxShadow:
    theme.palette.mode === "dark"
      ? "0 18px 48px -36px rgba(0, 0, 0, 0.8)"
      : "0 18px 40px -34px rgba(15, 23, 42, 0.16)",
}));

const DetailHeader = styled(Box)(({ theme }) => ({
  padding: "16px 20px",
  textAlign: "center",
  fontWeight: 700,
  color: theme.palette.text.primary,
  backgroundColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.background.paper, 0.88)
      : alpha(theme.palette.background.paper, 0.98),
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
}));

const LabelCell = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "14px 16px",
  fontWeight: 700,
  textAlign: "center",
  color: theme.palette.common.white,
  backgroundColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.primary.main, 0.34)
      : theme.palette.primary.dark,
  borderRight: `1px solid ${alpha(theme.palette.common.white, 0.12)}`,
  [theme.breakpoints.down("sm")]: {
    justifyContent: "flex-start",
    textAlign: "left",
    borderRight: "none",
    borderBottom: `1px solid ${alpha(theme.palette.common.white, 0.08)}`,
  },
}));

const ValueCell = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 52,
  padding: "14px 16px",
  color: theme.palette.text.secondary,
  backgroundColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.background.paper, 0.08)
      : alpha(theme.palette.background.paper, 0.99),
  [theme.breakpoints.down("sm")]: {
    justifyContent: "flex-start",
    textAlign: "left",
  },
}));

const VerticalRow = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "1fr",
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.65)}`,
  "&:last-of-type": {
    borderBottom: "none",
  },
}));

const VerticalLabel = styled(Box)(({ theme }) => ({
  padding: "12px 16px",
  fontWeight: 700,
  color: theme.palette.common.white,
  backgroundColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.primary.main, 0.28)
      : theme.palette.primary.dark,
}));

const VerticalValue = styled(Box)(({ theme }) => ({
  padding: "14px 16px",
  color: theme.palette.text.secondary,
  backgroundColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.background.paper, 0.1)
      : alpha(theme.palette.background.paper, 0.99),
}));

const Row = ({ title, columnsDetalle, rowsDet, row }) => {
  const customColumnGrid = (column, detalle, currentRow, isMobile = false) => {
    let type = column.handler ? "handler" : column?.tipo || "";
    type = column.checker ? "checker" : type;
    const value = detalle?.[column.name] ?? currentRow?.[column.name] ?? "N/A";

    switch (type) {
      case "handler":
        return isMobile ? (
          <IconButton onClick={() => column.handler.fn(detalle)} size="small">
            <column.icon width="22" height="22" />
          </IconButton>
        ) : (
          <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
            <IconButton
              onClick={() => column.handler.fn({ ...currentRow, ...detalle })}
              size="small"
            >
              <column.icon width="22" height="22" />
            </IconButton>
          </Box>
        );

      case "checker":
        return (
          <Box
            sx={{
              display: "flex",
              justifyContent: isMobile ? "flex-start" : "center",
              width: "100%",
            }}
          >
            <Checkbox checked={Boolean(value)} onChange={() => column.checker.fn(detalle)} />
          </Box>
        );

      case "date":
        return (
          <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
            {formatFirestoreTimestamp(value)}
          </Typography>
        );

      default:
        return (
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              fontWeight: 500,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              textAlign: isMobile ? "left" : "center",
            }}
          >
            {value}
          </Typography>
        );
    }
  };

  const renderInlineTable = () => (
    <Box sx={{ display: { xs: "none", sm: "block" } }}>
      <Table size="small" aria-label={`detalles de ${title.toLowerCase()}`}>
        <TableHead>
          <StyledTableRow>
            {columnsDetalle.map((column) => (
              <StyledTableCell key={column.name} align="center">
                {column.label}
              </StyledTableCell>
            ))}
          </StyledTableRow>
        </TableHead>
        <TableBody>
          {rowsDet.map((detalle, index) => (
            <StyledTableRow key={index}>
              {columnsDetalle.map((column) => (
                <StyledTableCell key={column.name} align="center">
                  {customColumnGrid(column, detalle, row)}
                </StyledTableCell>
              ))}
            </StyledTableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );

  const renderVerticalDetail = () => (
    <Box sx={{ display: { xs: "block", sm: "none" } }}>
      {rowsDet.map((detalle, recordIndex) => (
        <Box key={recordIndex} sx={{ display: "flex", flexDirection: "column" }}>
          {columnsDetalle.map((column) => (
            <VerticalRow key={column.name}>
              <VerticalLabel>{column.label}</VerticalLabel>
              <VerticalValue>{customColumnGrid(column, detalle, row, true)}</VerticalValue>
            </VerticalRow>
          ))}
        </Box>
      ))}
    </Box>
  );

  const renderVerticalDesktop = () => (
    <Box sx={{ display: { xs: "block", sm: "block" } }}>
      {rowsDet.map((detalle, recordIndex) => (
        <Box key={recordIndex} sx={{ display: "flex", flexDirection: "column" }}>
          {columnsDetalle.map((column) => (
            <VerticalRow
              key={column.name}
              sx={{
                gridTemplateColumns: { xs: "1fr", sm: "260px minmax(0, 1fr)" },
              }}
            >
              <VerticalLabel>{column.label}</VerticalLabel>
              <VerticalValue>{customColumnGrid(column, detalle, row)}</VerticalValue>
            </VerticalRow>
          ))}
        </Box>
      ))}
    </Box>
  );

  return (
    <DetailShell>
      <DetailHeader>{title}</DetailHeader>

      {rowsDet.length ? (
        columnsDetalle.length <= 6 ? (
          <>
            {renderInlineTable()}
            {renderVerticalDetail()}
          </>
        ) : (
          renderVerticalDesktop()
        )
      ) : (
        <Box sx={{ px: 3, py: 4, textAlign: "center" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "text.primary" }}>
            Sin datos
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5, color: "text.secondary" }}>
            No hay registros para mostrar en este detalle.
          </Typography>
        </Box>
      )}
    </DetailShell>
  );
};

export default Row;
