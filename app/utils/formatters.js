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

export const formatRupiahShort = (number) => {
  if (isNaN(number) || number === null || number === undefined) {
    return "Rp0";
  }

  if (number < 1000) {
    return `Rp${number}`;
  } else if (number < 1000000) {
    const value = number / 1000;
    return `Rp${value.toFixed(1).replace(/\.0$/, "")}K`;
  } else if (number < 1000000000) {
    const value = number / 1000000;
    return `Rp${value.toFixed(1).replace(/\.0$/, "")}M`;
  } else {
    const value = number / 1000000000;
    return `Rp${value.toFixed(1).replace(/\.0$/, "")}B`;
  }
};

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

export const formatBookingDateTime = (isoString) => {
  if (!isoString) return "Date not available";
  try {
    const date = new Date(isoString);
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    };
    return new Intl.DateTimeFormat("en-US", options).format(date);
  } catch (error) {
    console.error("Error formatting date:", error);
    return "Invalid Date";
  }
};

export const maskName = (name) => {
  if (!name || typeof name !== "string") {
    return "User";
  }
  const parts = name.trim().split(" ");
  if (parts.length > 1 && parts[parts.length - 1]) {
    return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
  }
  return parts[0];
};
