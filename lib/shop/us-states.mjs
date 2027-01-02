/** The 50 U.S. states we ship to, with their ZIP code areas. Shared by the website and scripts/admin.mjs. */
export const COUNTRY = "United States";

/** [code, name, first three ZIP digits]. Includes the few areas that USPS serves from a neighboring state. */
const table = [
  ["AL", "Alabama", "350-369"],
  ["AK", "Alaska", "995-999"],
  ["AZ", "Arizona", "850-865"],
  ["AR", "Arkansas", "716-729"],
  ["CA", "California", "900-961"],
  ["CO", "Colorado", "800-816"],
  ["CT", "Connecticut", "060-069"],
  ["DE", "Delaware", "197-199"],
  ["FL", "Florida", "320-349"],
  ["GA", "Georgia", "300-319 398-399"],
  ["HI", "Hawaii", "967-968"],
  ["ID", "Idaho", "832-838"],
  ["IL", "Illinois", "600-629"],
  ["IN", "Indiana", "460-479"],
  ["IA", "Iowa", "500-528"],
  ["KS", "Kansas", "660-679"],
  ["KY", "Kentucky", "400-427"],
  ["LA", "Louisiana", "700-714"],
  ["ME", "Maine", "039-049"],
  ["MD", "Maryland", "206-219"],
  ["MA", "Massachusetts", "010-027 055"],
  ["MI", "Michigan", "480-499"],
  ["MN", "Minnesota", "550-567"],
  ["MS", "Mississippi", "386-397"],
  ["MO", "Missouri", "630-658"],
  ["MT", "Montana", "590-599"],
  ["NE", "Nebraska", "680-693"],
  ["NV", "Nevada", "889-898"],
  ["NH", "New Hampshire", "030-038"],
  ["NJ", "New Jersey", "070-089"],
  ["NM", "New Mexico", "870-884"],
  ["NY", "New York", "005 063 100-149"],
  ["NC", "North Carolina", "270-289"],
  ["ND", "North Dakota", "580-588"],
  ["OH", "Ohio", "430-459"],
  ["OK", "Oklahoma", "730-749"],
  ["OR", "Oregon", "970-979"],
  ["PA", "Pennsylvania", "150-196"],
  ["RI", "Rhode Island", "028-029"],
  ["SC", "South Carolina", "290-299"],
  ["SD", "South Dakota", "570-577"],
  ["TN", "Tennessee", "370-385"],
  ["TX", "Texas", "733 739 750-799 885"],
  ["UT", "Utah", "840-847"],
  ["VT", "Vermont", "050-059"],
  ["VA", "Virginia", "201 220-246"],
  ["WA", "Washington", "980-994"],
  ["WV", "West Virginia", "247-268"],
  ["WI", "Wisconsin", "530-549"],
  ["WY", "Wyoming", "820-831 834"],
];

export const US_STATES = table.map(([code, name]) => ({ code, name }));

/**
 * "CA", "ca" or "California" → "CA". Empty when it is not one of the 50 states.
 * @param {string} value
 */
export function toStateCode(value) {
  const text = value.trim().toLowerCase();
  return US_STATES.find((state) => state.code.toLowerCase() === text || state.name.toLowerCase() === text)?.code ?? "";
}

/** @param {string} value */
export const isZip = (value) => /^\d{5}(-\d{4})?$/.test(value.trim());

/**
 * @param {string} zip
 * @param {string} code
 */
export function isZipInState(zip, code) {
  const area = Number(zip.trim().slice(0, 3));
  const ranges = table.find((row) => row[0] === code)?.[2].split(" ") ?? [];
  return ranges.some((range) => {
    const [from, to = from] = range.split("-").map(Number);
    return area >= from && area <= to;
  });
}
