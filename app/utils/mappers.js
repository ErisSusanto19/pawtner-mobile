import { colors } from "../constants/colors";

export const mapDataToView = (item) => {
  const isService = "basePrice" in item || item.type === "service";
  const category = item.category?.toUpperCase() || "DEFAULT";
  let uiProps = { icon: "cube-outline", bgColor: colors.placeholder };

  // --- THIS IS THE CRITICAL FIX ---
  // Extract business details from the nested `business` object.
  // We use optional chaining (?.) to prevent crashes if `item.business` is null or missing.
  const businessId = item.business?.businessId;
  const businessName = item.business?.businessName;

  if (isService) {
    switch (category) {
      case "GROOMING":
        uiProps = { icon: "cut-outline", bgColor: colors.alertNegative };
        break;
      case "VETERINARY":
        uiProps = { icon: "medkit-outline", bgColor: colors.alertPositive };
        break;
      case "BOARDING":
        uiProps = { icon: "home-outline", bgColor: colors.emergencyBackground };
        break;
      case "DAYCARE":
        uiProps = { icon: "happy-outline", bgColor: colors.buttonSecondaryBg };
        break;
      default:
        uiProps = { icon: "star-outline", bgColor: colors.placeholder };
        break;
    }
    return {
      ...item,
      ...uiProps,
      businessId, // Add the flattened property
      businessName, // Add the flattened property
      price: item.basePrice || item.price,
      type: "service",
    };
  } else {
    switch (category) {
      case "FOOD":
        uiProps = { icon: "fast-food-outline", bgColor: colors.alertPositive };
        break;
      case "TOYS":
        uiProps = {
          icon: "tennisball-outline",
          bgColor: colors.emergencyBackground,
        };
        break;
      case "ACCESSORIES":
        uiProps = { icon: "walk-outline", bgColor: colors.buttonSecondaryBg };
        break;
      case "HEALTH":
        uiProps = { icon: "pulse-outline", bgColor: colors.alertPositive };
        break;
      case "GROOMING_KIT":
        uiProps = { icon: "brush-outline", bgColor: colors.placeholder };
        break;
      default:
        uiProps = { icon: "cube-outline", bgColor: colors.placeholder };
        break;
    }
    return {
      ...item,
      ...uiProps,
      businessId, // Add the flattened property
      businessName, // Add the flattened property
      type: "product",
    };
  }
};
