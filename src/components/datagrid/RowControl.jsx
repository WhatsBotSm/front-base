import React from "react";
import Row from "./rows/Row.jsx";

const RowControl = ({ title, type, columnsDetalle, rowsDet, row }) => {
  switch (type) {
    case "table":
      return <Row title={title} columnsDetalle={columnsDetalle} rowsDet={rowsDet} row={row} />;
    default:
      return null;
  }
};

export default RowControl;
