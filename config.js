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
    transfer: {
      hubLongitude: 11.765613,
      busLine: "451",
      busToHomeVia: "Karwendelplatz",
      busFromHomeDirectionId: "0",
      maxWaitMinutes: 10,
      tightWaitMinutes: 3,
      count: 3,
    },
    stations: [
      { key: "rail", group: "rail", stopId: "de-DELFI_de:09175:4000:1:1", mode: "SUBURBAN" },
      { key: "bus", group: "bus", stopId: "de-DELFI_de:09175:4229:0:1", mode: "BUS" },
      { key: "trudering", group: "rail", stopId: "de-DELFI_de:09162:920", mode: "SUBURBAN" },
      { key: "returnbus", group: "bus", stopId: "de-DELFI_de:09175:4000:1:1", mode: "BUS" },
    ],
  },
};
