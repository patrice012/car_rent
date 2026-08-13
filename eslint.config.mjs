// eslint-config-next v16 exporte directement un tableau de configurations
// plates : on l'étale, sans l'appeler comme une fonction.
import next from "eslint-config-next";

const configuration = [
  { ignores: [".next/**", "node_modules/**", "velum-togo-location-vehicules_1.jsx"] },
  ...next,
];

export default configuration;
