import { TextField, MenuItem, Box } from "@mui/material";
import { styled } from "@mui/material/styles";
import banderaMx from "@/assets/images/flags/banderaMx.jpg";
import banderaUsa from "@/assets/images/flags/banderaUsa.png";
import banderaUk from "@/assets/images/flags/banderaUk.png";
import banderaEs from "@/assets/images/flags/banderaEs.png";

// Contenedor principal con CSS Grid
const InputContainer = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "auto 1fr", // País ancho automático, teléfono ocupa resto
  gap: theme.spacing(1),
  width: "100%",
  alignItems: "start",

  // Responsive: en pantallas pequeñas se apilan verticalmente
  [theme.breakpoints.down("sm")]: {
    gridTemplateColumns: "1fr",
  },
}));

// Selector de país con ancho fijo
const CountrySelect = styled(TextField)(({ theme }) => ({
  minWidth: 140,
  "& .MuiInputBase-root": {
    height: "42px",
  },
}));

// Campo de teléfono que ocupa el espacio restante
const PhoneInput = styled(TextField)(({ theme }) => ({
  minWidth: 140,
  "& .MuiInputBase-root": {
    width: "100%",
  },
}));

const CountryPhoneInput = ({
  disabled,
  selectedCountry,
  onCountryChange,
  phone,
  onPhoneChange,
  error,
  helperText,
  label,
}) => {
  // Lista de Códigos de País
  const countryCodes = [
    { code: "521", name: "MX", flag: banderaMx },
    { code: "1", name: "USA", flag: banderaUsa },
    { code: "44", name: "UK", flag: banderaUk },
    { code: "34", name: "ESP", flag: banderaEs },
  ];

  return (
    <InputContainer>
      {/* Selector de país - primera columna */}
      <CountrySelect
        select
        disabled={disabled || false}
        label="País"
        fontWeight={600}
        value={selectedCountry}
        onChange={onCountryChange}
        error={error}
      >
        {countryCodes.map((country) => (
          <MenuItem key={country.code} value={country.code}>
            <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
              <img
                src={country.flag}
                style={{
                  width: "30px",
                  height: "20px",
                  marginRight: "8px",
                  objectFit: "cover",
                }}
                alt={country.name}
              />
              <span>
                (+{country.code}) {country.name}
              </span>
            </div>
          </MenuItem>
        ))}
      </CountrySelect>

      {/* Campo de número de teléfono - segunda columna */}
      <PhoneInput
        fullWidth
        disabled={disabled || false}
        label={label || "Número"}
        value={phone}
        onInput={(e) => {
          e.target.value = e.target.value.replace(/[^0-9]/g, "");
        }}
        onChange={onPhoneChange}
        inputProps={{ maxLength: 10 }}
        error={error}
        helperText={phone.length > 0 && phone.length < 10 ? "El número debe tener 10 dígitos" : ""}
        FormHelperTextProps={{
          sx: {
            color: "#ff7043",
            fontWeight: 500,
          },
        }}
      />
    </InputContainer>
  );
};

export default CountryPhoneInput;
