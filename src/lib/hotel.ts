export const HOTEL = {
  name: "BFSSQUARE Hotel & Bar",
  short: "BFSSQUARE",
  address:
    "Block A, Plot 4, Araromi C.T.C.U Ltd. Estate, Off Old Sagamu/Abeokuta Road, Araromi, Tollgate, Sagamu 121101, Ogun State",
  // Placeholder contact details — replace with real ones.
  phone: "+234 800 000 0000",
  email: "info@bfssquarehotel.ng",
  mapQuery: "Araromi Tollgate Sagamu Ogun State",
};

export const naira = (n: number | string | null | undefined) =>
  "₦" + Number(n ?? 0).toLocaleString("en-NG", { maximumFractionDigits: 0 });
