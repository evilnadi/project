import { listAll, listPage, saveRow } from "./api.js";

const path = "/fault_causes";
const fields =
  "id,equipment_type_id,cause_type_id,diagnostic_method,solution,equipment_types(name),cause_types(name,fault_categories(name))";
const allowedSort = { id: "id", equipment: "equipment_types(name)", cause: "cause_types(name)" };

export const getFaultCauses = ({ page, pageSize, filters = {}, sort = { field: "id", direction: "asc" }, signal }) => {
  const direction = sort.direction === "desc" ? "desc" : "asc";
  const field = allowedSort[sort.field] ?? "id";
  const params = { select: fields, order: field + "." + direction + (field === "id" ? "" : ",id.asc") };

  if (filters.equipmentId) {
    params.equipment_type_id = "eq." + filters.equipmentId;
  }

  if (filters.symptomId) {
    params.select += ",matching:fault_cause_symptoms!inner()";
    params["matching.symptom_id"] = "eq." + filters.symptomId;
  }

  return listPage(path, { params, page, pageSize, signal });
};

export const listCauseOptions = (signal) =>
  listAll(path, { select: "id,equipment_types(name),cause_types(name)", order: "id.asc" }, signal);

export const describeFaultCause = (cause) =>
  [cause?.equipment_types?.name, cause?.cause_types?.name].filter(Boolean).join(" — ") ||
  (cause ? "Причина № " + cause.id : "Причина недоступна");

export const saveFaultCause = (data, id) =>
  id ? saveRow(path, "PATCH", data, { id: "eq." + id }) : saveRow(path, "POST", data);

export const deleteFaultCause = (id) => saveRow(path, "DELETE", undefined, { id: "eq." + id });

export const validateFaultCause = (cause) => {
  const equipment_type_id = Number(cause.equipment_type_id);
  const cause_type_id = Number(cause.cause_type_id);
  const diagnostic_method = cause.diagnostic_method?.trim() ?? "";
  const solution = cause.solution?.trim() ?? "";
  const errors = {};

  if (!Number.isInteger(equipment_type_id) || equipment_type_id <= 0) {
    errors.equipment_type_id = "Выберите тип оборудования.";
  }

  if (!Number.isInteger(cause_type_id) || cause_type_id <= 0) {
    errors.cause_type_id = "Выберите причину поломки.";
  }

  if (!diagnostic_method) {
    errors.diagnostic_method = "Опишите способ диагностики.";
  }

  if (!solution) {
    errors.solution = "Укажите способ устранения.";
  }

  return { errors, data: { equipment_type_id, cause_type_id, diagnostic_method, solution } };
};
