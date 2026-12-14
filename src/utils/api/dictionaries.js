import { listAll, saveRow } from "./api.js";

const dictionary = (key, title, maxLength, hasCategory = false) => {
  const path = "/" + key;
  const select = hasCategory ? "id,name,category_id,fault_categories(name)" : "id,name";
  return {
    key,
    title,
    maxLength,
    hasCategory,
    api: {
      list: (signal) => listAll(path, { select, order: "name.asc,id.asc" }, signal),
      add: (data) => saveRow(path, "POST", data),
      update: (id, data) => saveRow(path, "PATCH", data, { id: "eq." + id }),
      remove: (id) => saveRow(path, "DELETE", undefined, { id: "eq." + id }),
    },
  };
};

export const equipmentTypes = dictionary("equipment_types", "Типы оборудования", 64);
export const failureSymptoms = dictionary("failure_symptoms", "Признаки неисправностей", 128);
export const faultCategories = dictionary("fault_categories", "Категории поломок", 64);
export const causeTypes = dictionary("cause_types", "Справочник причин поломок", 256, true);
export const dictionaries = [equipmentTypes, failureSymptoms, faultCategories, causeTypes];

export const dictionaryData = (definition, fields) => {
  const name = fields.name ?? "";

  if (!name.trim()) {
    throw new Error("Введите название.");
  }

  if (name !== name.trim() || /[\p{Cc}]/u.test(name)) {
    throw new Error("Удалите пробелы по краям и управляющие символы.");
  }

  if (Array.from(name).length > definition.maxLength) {
    throw new Error("Максимальная длина названия — " + definition.maxLength + " символов.");
  }

  if (definition.hasCategory) {
    const category_id = Number(fields.category_id);

    if (!Number.isInteger(category_id) || category_id <= 0) {
      throw new Error("Выберите категорию.");
    }

    return { name, category_id };
  }

  return { name };
};
