export const config = {
  timezone: "Europe/Berlin",
  weather: {
    latitude: 48.1058,
    longitude: 11.771,
    refreshMs: 10 * 60 * 1000,
  },
  transit: {
    baseUrl: "https://api.transitous.org/api/v6/stoptimes",
    refreshMs: 60 * 1000,
    count: 5,
    stations: [
      { key: "rail", stopId: "de-DELFI_de:09175:4000:1:1", mode: "SUBURBAN" },
      { key: "bus", stopId: "de-DELFI_de:09175:4229:0:1", mode: "BUS" },
    ],
  },
};
