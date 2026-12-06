const MVP_FORM_FIELDS = [
  { scope: 'scope_1', subCategory: 'Stationary Combustion', inputKey: 'natural_gas_consumption', label: 'Natural Gas Consumption', unit: 'therms', dataType: 'number', ownerDept: 'Facilities Management', factorKey: 'natural_gas_stationary' },
  { scope: 'scope_1', subCategory: 'Stationary Combustion', inputKey: 'diesel_backup_generators', label: 'Diesel / Fuel Oil (Generators)', unit: 'Liters', dataType: 'number', ownerDept: 'Facilities Management', factorKey: 'diesel_stationary' },
  { scope: 'scope_1', subCategory: 'Mobile Combustion', inputKey: 'fleet_fuel_diesel', label: 'Campus Fleet Diesel Consumption', unit: 'Liters', dataType: 'number', ownerDept: 'Transport', factorKey: 'diesel_mobile' },
  { scope: 'scope_1', subCategory: 'Mobile Combustion', inputKey: 'fleet_fuel_petrol', label: 'Campus Fleet Petrol Consumption', unit: 'Liters', dataType: 'number', ownerDept: 'Transport', factorKey: 'petrol_mobile' },
  { scope: 'scope_1', subCategory: 'Mobile Combustion', inputKey: 'fleet_mileage', label: 'Fleet Vehicle Mileage (Cross-check)', unit: 'km', dataType: 'number', ownerDept: 'Transport', factorKey: null },
  { scope: 'scope_1', subCategory: 'Fugitive Emissions', inputKey: 'refrigerant_recharge', label: 'Refrigerant Leakage / Recharge', unit: 'kg', dataType: 'number', enumField: 'gasType', enumOptions: ['R-410A', 'R-134a', 'R-32'], ownerDept: 'Facilities Management', factorKey: 'refrigerant_dynamic' },

  { scope: 'scope_2', subCategory: 'Purchased Electricity', inputKey: 'grid_electricity_kwh', label: 'Grid Electricity Consumption', unit: 'kWh', dataType: 'number', ownerDept: 'Facilities Management', factorKey: 'grid_electricity_india' },
  { scope: 'scope_2', subCategory: 'Purchased Heat/Steam', inputKey: 'district_heating_kwh', label: 'District Heating / Steam', unit: 'kWh', dataType: 'number', ownerDept: 'Facilities Management', factorKey: 'district_heating' },
  { scope: 'scope_2', subCategory: 'On-site Renewables', inputKey: 'solar_generation_kwh', label: 'On-site Solar Generation Output', unit: 'kWh', dataType: 'number', ownerDept: 'Facilities Management', factorKey: 'onsite_solar' },
  { scope: 'scope_2', subCategory: 'On-site Renewables', inputKey: 'solar_self_consumed_kwh', label: 'Solar Self-Consumed on Campus', unit: 'kWh', dataType: 'number', ownerDept: 'Facilities Management', factorKey: 'onsite_solar' },
  { scope: 'scope_2', subCategory: 'RECs & PPAs', inputKey: 'recs_purchased_mwh', label: 'Renewable Energy Certificates (RECs)', unit: 'MWh', dataType: 'number', ownerDept: 'Procurement / Finance', factorKey: 'rec_offset' },

  { scope: 'scope_3', subCategory: 'Cat 1: Purchased Goods', inputKey: 'procurement_spend_inr', label: 'Purchased Goods & Services Spend', unit: 'INR (Lakhs)', dataType: 'number', enumField: 'spendCategory', enumOptions: ['IT Equipment', 'Catering', 'Lab Supplies', 'General'], ownerDept: 'Procurement / Finance', factorKey: 'spend_general_inr' },
  { scope: 'scope_3', subCategory: 'Cat 5: Waste', inputKey: 'waste_landfill_tonnes', label: 'Waste Sent to Landfill', unit: 'Tonnes', dataType: 'number', ownerDept: 'Facilities Management', factorKey: 'waste_landfill' },
  { scope: 'scope_3', subCategory: 'Cat 5: Waste', inputKey: 'waste_recycled_tonnes', label: 'Waste Recycled / Composted', unit: 'Tonnes', dataType: 'number', ownerDept: 'Facilities Management', factorKey: 'waste_recycled' },
  { scope: 'scope_3', subCategory: 'Cat 6: Business Travel', inputKey: 'air_travel_km', label: 'Business Air Travel', unit: 'km', dataType: 'number', enumField: 'cabinClass', enumOptions: ['economy', 'business'], ownerDept: 'Procurement / Finance', factorKey: 'air_travel_economy' },
  { scope: 'scope_3', subCategory: 'Cat 6: Business Travel', inputKey: 'rail_travel_km', label: 'Business Rail Travel', unit: 'km', dataType: 'number', ownerDept: 'Procurement / Finance', factorKey: 'rail_travel' },
  { scope: 'scope_3', subCategory: 'Cat 6: Business Travel', inputKey: 'road_taxi_travel_km', label: 'Rental Car / Taxi Travel', unit: 'km', dataType: 'number', ownerDept: 'Procurement / Finance', factorKey: 'road_taxi_travel' },
  { scope: 'scope_3', subCategory: 'Cat 7: Commuting', inputKey: 'student_staff_commute_km', label: 'Student & Staff Commuting', unit: 'km', dataType: 'number', enumField: 'commuteMode', enumOptions: ['bus', 'car', 'two_wheeler'], ownerDept: 'HR / International Office', factorKey: 'commute_bus' }
];

module.exports = { MVP_FORM_FIELDS };