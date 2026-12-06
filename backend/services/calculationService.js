const EmissionFactor = require('../models/EmissionFactor');
const { MVP_FORM_FIELDS } = require('./formSchema');

const resolveFactorKey = (inputKey, metadata = {}) => {
  if (inputKey === 'refrigerant_recharge') {
    const gas = (metadata.gasType || 'R-410A').toUpperCase();
    if (gas === 'R-134A') return 'refrigerant_r134a';
    if (gas === 'R-32') return 'refrigerant_r32';
    return 'refrigerant_r410a';
  }
  if (inputKey === 'air_travel_km' && metadata.cabinClass === 'business') {
    return 'air_travel_business';
  }
  if (inputKey === 'student_staff_commute_km') {
    if (metadata.commuteMode === 'car') return 'commute_car';
    if (metadata.commuteMode === 'two_wheeler') return 'commute_two_wheeler';
    return 'commute_bus';
  }
  const fieldDef = MVP_FORM_FIELDS.find((f) => f.inputKey === inputKey);
  return fieldDef ? fieldDef.factorKey : null;
};

const calculateEmissions = async (inputKey, value, metadata = {}) => {
  const factorKey = resolveFactorKey(inputKey, metadata);
  if (!factorKey) {
    return { calculatedCo2eKg: 0, factorUsed: { factorKey: null, value: 0, unit: "none" } };
  }
  const factor = await EmissionFactor.findOne({ factorKey });
  if (!factor) {
    return { calculatedCo2eKg: 0, factorUsed: { factorKey, value: 0, unit: "missing" } };
  }
  const calculatedCo2eKg = Number((Number(value) * factor.value).toFixed(4));
  return {
    calculatedCo2eKg,
    factorUsed: { factorKey: factor.factorKey, value: factor.value, unit: factor.unit }
  };
};

module.exports = { calculateEmissions };