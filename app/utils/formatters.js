// pawtner-mobile-develop/app/utils/formatters.js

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

// ADD THIS NEW FUNCTION
export const timeUntil = (dateString) => {
  if (!dateString) return "N/A";

  const futureDate = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.round((futureDate - now) / 1000);

  if (diffInSeconds < 0) return "soon";

  const days = Math.floor(diffInSeconds / 86400);
  if (days > 1) return `${days} days`;
  if (days === 1) return `1 day`;

  const hours = Math.floor(diffInSeconds / 3600) % 24;
  if (hours > 1) return `${hours} hours`;
  if (hours === 1) return `1 hour`;

  const minutes = Math.floor(diffInSeconds / 60) % 60;
  if (minutes > 1) return `${minutes} minutes`;

  return "a moment";
};
