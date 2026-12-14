import { listPage, saveRow } from "./api.js";

const path = "/fault_cause_symptoms";
const fields =
  "fault_cause_id,symptom_id,failure_symptoms(name),fault_causes(id,equipment_types(name),cause_types(name))";

const keyFilters = ({ fault_cause_id, symptom_id }) => ({
  fault_cause_id: "eq." + fault_cause_id,
  symptom_id: "eq." + symptom_id,
});

export const getFaultCauseSymptoms = ({ page, pageSize, signal }) =>
  listPage(path, { params: { select: fields, order: "fault_cause_id.asc,symptom_id.asc" }, page, pageSize, signal });

export const saveFaultCauseSymptom = (data, original) =>
  original ? saveRow(path, "PATCH", data, keyFilters(original)) : saveRow(path, "POST", data);

export const deleteFaultCauseSymptom = (original) => saveRow(path, "DELETE", undefined, keyFilters(original));
