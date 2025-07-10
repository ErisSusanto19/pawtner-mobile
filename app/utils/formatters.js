export const formatRupiah = (number) => {
  if (isNaN(number) || number === null || number === undefined) {
    number = 0;
  }

  const formatter = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return formatter.format(number);
};
