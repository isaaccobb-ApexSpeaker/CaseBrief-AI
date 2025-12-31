import { 
  PRACTICE_AREA_TEMPLATES, 
  getAllTemplates, 
  getTemplateById, 
  getTemplateDisplayName,
  type PracticeAreaType,
  type PracticeAreaTemplate 
} from "@shared/practice-area-templates";

export function usePracticeTemplates() {
  return {
    templates: PRACTICE_AREA_TEMPLATES,
    allTemplates: getAllTemplates(),
    getTemplate: getTemplateById,
    getDisplayName: getTemplateDisplayName,
  };
}

export function useTemplateById(id: PracticeAreaType): PracticeAreaTemplate {
  return getTemplateById(id);
}
