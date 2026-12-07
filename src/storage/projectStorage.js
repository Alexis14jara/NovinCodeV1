const PROJECTS_KEY = 'novincode:projects:v1';
const ACTIVE_PROJECT_ID_KEY = 'novincode:active-project-id:v1';

export function loadProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects) {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    return true;
  } catch {
    return false;
  }
}

export function loadActiveProjectId() {
  try {
    return localStorage.getItem(ACTIVE_PROJECT_ID_KEY) || '';
  } catch {
    return '';
  }
}

export function saveActiveProjectId(id) {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_PROJECT_ID_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_PROJECT_ID_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function exportProjectJson(project) {
  const payload = {
    app: 'NovinCode',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    project
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedProjectJson(rawText) {
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('El archivo JSON no tiene un formato válido.');
  }
  const candidate = parsed.project && typeof parsed.project === 'object' ? parsed.project : parsed;
  if (!candidate.config || typeof candidate.config !== 'object') {
    throw new Error('El archivo JSON no contiene una configuración de proyecto de NovinCode.');
  }
  return {
    id: `proj-${Date.now().toString(36)}`,
    name: candidate.name ? `${candidate.name} (Importado)` : 'Proyecto Importado',
    updatedAt: new Date().toISOString(),
    config: candidate.config
  };
}
